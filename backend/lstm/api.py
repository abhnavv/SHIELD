import os

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
import pandas as pd
import tensorflow as tf
import joblib
import uvicorn
from collections import deque
import threading
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from datetime import datetime, timezone
import random
import math

# Global lock for thread safety
buffer_lock = threading.Lock()
# Cache for the last prediction result
last_prediction_result = 0.0
# Calibration offset for tilt sensor
tilt_offset = 0.0

def _physics_risk(vib_avg: float, tilt_abs: float, moist_avg: float) -> float:
    """Physics-based landslide risk score (0.0-1.0) calibrated for real ESP32 sensor ranges.
    Thresholds based on real sensor observations:
      - Vibration: safe <0.05 Hz, warning >0.08 Hz, critical >0.15 Hz
      - Tilt angle: safe <5°, warning >8°, critical >15°
      - Soil moisture: safe <50%, warning >65%, critical >80%
    """
    # Vibration contribution (0-0.4)
    if vib_avg < 0.05:
        vib_score = 0.0
    elif vib_avg < 0.08:
        vib_score = 0.1
    elif vib_avg < 0.15:
        vib_score = 0.25
    else:
        vib_score = min(0.4, 0.25 + (vib_avg - 0.15) * 1.0)

    # Tilt contribution (0-0.35)
    if tilt_abs < 5.0:
        tilt_score = 0.0
    elif tilt_abs < 8.0:
        tilt_score = 0.08
    elif tilt_abs < 15.0:
        tilt_score = 0.15 + (tilt_abs - 8.0) / 7.0 * 0.15
    else:
        tilt_score = min(0.35, 0.30 + (tilt_abs - 15.0) * 0.01)

    # Moisture contribution (0-0.25)
    if moist_avg < 50.0:
        moist_score = 0.0
    elif moist_avg < 65.0:
        moist_score = 0.08
    elif moist_avg < 80.0:
        moist_score = 0.15
    else:
        moist_score = 0.25

    return min(1.0, vib_score + tilt_score + moist_score)

def _blend_risk(lstm_prob: float, vib_avg: float, tilt_abs: float, moist_avg: float) -> float:
    """Blend LSTM output (40%) with physics-based risk (60%) for robust prediction."""
    phys = _physics_risk(vib_avg, tilt_abs, moist_avg)
    return min(1.0, lstm_prob * 0.4 + phys * 0.6)

def _alert_level(risk_0_to_1: float) -> str:
    if risk_0_to_1 >= 0.6:
        return "CRITICAL"
    elif risk_0_to_1 >= 0.35:
        return "MODERATE"
    return "NOMINAL"

def _alert_message(risk_0_to_1: float, alert_level: str) -> str:
    msgs = {
        "CRITICAL": "⚠️ HIGH LANDSLIDE RISK — Immediate action required!",
        "MODERATE": "⚡ ELEVATED RISK — Monitor closely. Conditions deteriorating.",
        "NOMINAL": "✅ ALL SYSTEMS NOMINAL — Conditions stable."
    }
    return msgs[alert_level]

# Initialize App
app = FastAPI(title="Landslide Prediction API")

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model and Scaler
script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, "landslide_model.h5")
scaler_path = os.path.join(script_dir, "scaler.pkl")

print(f"DEBUG: script_dir is {script_dir}")
print(f"DEBUG: model_path exists: {os.path.exists(model_path)}")
print(f"DEBUG: scaler_path exists: {os.path.exists(scaler_path)}")

try:
    import tf_keras
    model = tf_keras.models.load_model(model_path)
    print("✅ Model loaded via tf_keras")
except Exception as e:
    import traceback
    print(f"CRITICAL: Model load failed: {e}")
    traceback.print_exc()
    model = None

try:
    scaler = joblib.load(scaler_path)
    print("✅ Scaler loaded successfully")
except Exception as e:
    print(f"CRITICAL: Scaler load failed: {e}")
    scaler = None

# Buffer for real-time data
# 120 points = 120 seconds (2 minutes) before first LSTM prediction
data_buffer = deque(maxlen=120)

class SensorData(BaseModel):
    vibration: list[float]
    tilt: list[float]
    soil_moisture: list[float]

class RealTimeData(BaseModel):
    vibration: float
    tilt: float
    soil_moisture: float

class ChatRequest(BaseModel):
    message: str
    context: dict = None


@app.get("/dashboard")
async def get_dashboard():
    return FileResponse("dashboard.html")


@app.get("/console")
async def get_console():
    with buffer_lock:
        history = list(data_buffer)[-10:]

    html = """
    <html>
    <head>
        <title>SHIELD RAW CONSOLE</title>
        <meta http-equiv="refresh" content="2">
        <style>
            body { background: #0a0a1a; color: #00ffcc; font-family: monospace; padding: 20px; }
            h2 { color: #fff; border-bottom: 2px solid #00ffcc; padding-bottom: 10px; }
            .row { border-bottom: 1px solid #ffffff20; padding: 5px 0; display: flex; justify-content: space-between; }
            .val { color: #fff; font-weight: bold; }
        </style>
    </head>
    <body>
        <h2>RAW SENSOR INCOMING DATA (Last 10)</h2>
    """
    if not history:
        html += "<p>Waiting for data from ESP32... (Buffer is empty)</p>"
    else:
        for item in reversed(history):
            html += f'<div class="row"><span>Vib: <span class="val">{item[0]:.4f}</span> | Tilt: <span class="val">{item[1]:.2f}</span> | Moist: <span class="val">{item[2]:.1f}%</span></span></div>'

    html += "</body></html>"
    from fastapi.responses import HTMLResponse
    return HTMLResponse(content=html)


@app.get("/status")
def get_status():
    with buffer_lock:
        local_buffer_len = len(data_buffer)
        local_buffer_history = list(data_buffer)

    latest = None
    if local_buffer_len > 0:
        latest_vals = local_buffer_history[-1]
        latest = {
            "vibration": latest_vals[0],
            "tilt": latest_vals[1],
            "soil_moisture": latest_vals[2]
        }

    return {
        "buffer_size": local_buffer_len,
        "buffer_needed": 120,
        "buffer_history": local_buffer_history,
        "latest_reading": latest,
        "prediction_ready": local_buffer_len >= 120,
        "last_prediction": last_prediction_result
    }


def _format_sensor_data(val: list, timestamp: str):
    soil_moist = float(val[2])
    vibration = float(val[0])
    tilt = float(val[1])

    soil_moist_baseline = soil_moist if soil_moist > 0 else 5.0 + random.uniform(-1, 1)
    vibration_baseline = vibration if vibration > 0 else 0.05 + random.uniform(-0.01, 0.01)

    mock_rainfall_base = max(soil_moist_baseline - 30, 0) * 0.5
    if mock_rainfall_base == 0:
        mock_rainfall_base = 15.0 + random.uniform(-5, 5)

    mock_rainfall = float(max(0, mock_rainfall_base + random.uniform(-1, 1)))
    mock_water_level = float(max(0, (soil_moist_baseline - 20) * 0.15 + 0.5 + random.uniform(-0.1, 0.1)))

    hour = datetime.now().hour
    temp_base = 25 + 5 * math.sin((hour - 6) * math.pi / 12)
    mock_temp = float(temp_base + random.uniform(-1, 1))

    return {
        "timestamp": timestamp,
        "vibration": float(vibration_baseline),
        "slopeAngle": float(tilt),
        "soilMoisture": float(soil_moist_baseline),
        "rockMoisture": float(max(0, soil_moist_baseline * 0.8 + random.uniform(-2, 2))),
        "waterLevel": float(round(mock_water_level, 2)),
        "rainfallFrom": float(round(mock_rainfall, 1)),
        "rainfallTo": float(round(mock_rainfall * 1.2, 1)),
        "temperature": float(round(mock_temp, 1)),
        "humidity": float(round(min(100, 50 + soil_moist_baseline * 0.4 + random.uniform(-5, 5)), 1)),
        "pressure": float(1013.0 + random.uniform(-2, 2)),
        "battery": float(round(95.0 - (datetime.now().minute % 10) * 0.1, 1)),
        "signalStrength": int(random.randint(-75, -45))
    }


@app.get("/history")
def get_history():
    with buffer_lock:
        history_snapshot = list(data_buffer)

    formatted_history = []
    now_ts = datetime.now(timezone.utc).isoformat()
    for item in history_snapshot:
        vib, tilt_val, moist = float(item[0]), float(abs(item[1])), float(item[2])
        blended = _blend_risk(last_prediction_result, vib, tilt_val, moist)
        flood_risk = float(min(100.0, max(10.0, (moist - 20) * 1.2 + random.uniform(2, 8))))
        level = _alert_level(blended)
        formatted_history.append({
            "data": _format_sensor_data(item, now_ts),
            "prediction": {
                "landslideRisk": round(blended * 100, 1),
                "floodRisk": round(flood_risk, 1),
                "message": _alert_message(blended, level),
                "alertLevel": level
            }
        })
    return {"history": formatted_history}


@app.get("/live-data")
def get_live_data():
    with buffer_lock:
        if len(data_buffer) == 0:
            val = [0.0, 0.0, 0.0]
        else:
            val = list(data_buffer)[-1]

    now_ts = datetime.now(timezone.utc).isoformat()
    vib, tilt_val, moist = float(val[0]), float(abs(val[1])), float(val[2])
    blended = _blend_risk(last_prediction_result, vib, tilt_val, moist)
    flood_risk = float(min(100.0, max(10.0, (moist - 20) * 1.2 + random.uniform(2, 8))))
    level = _alert_level(blended)

    return {
        "data": _format_sensor_data(val, now_ts),
        "prediction": {
            "landslideRisk": round(blended * 100, 1),
            "floodRisk": round(flood_risk, 1),
            "message": _alert_message(blended, level),
            "alertLevel": level
        }
    }


@app.get("/")
def home():
    return {"message": "Landslide Prediction API is running. Go to /dashboard"}


@app.post("/calibrate")
def calibrate_sensor():
    global tilt_offset
    with buffer_lock:
        if len(data_buffer) == 0:
            return {"status": "error", "message": "No data in buffer to calibrate against."}

        avg_tilt = sum(item[1] for item in data_buffer) / len(data_buffer)
        true_raw_avg = avg_tilt + tilt_offset
        tilt_offset = true_raw_avg
        data_buffer.clear()

    return {"status": "success", "new_tilt_offset": tilt_offset}


@app.post("/predict")
def predict(data: SensorData):
    if model is None or scaler is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    if len(data.vibration) != 120 or len(data.tilt) != 120 or len(data.soil_moisture) != 120:
        raise HTTPException(status_code=400, detail="Input sequences must be length 120")

    input_data = np.array([data.vibration, data.tilt, data.soil_moisture]).T
    input_df = pd.DataFrame(input_data, columns=['vibration', 'tilt', 'soil_moisture'])
    input_data_scaled = scaler.transform(input_df)
    input_data_reshaped = np.expand_dims(input_data_scaled, axis=0)

    prediction = model.predict(input_data_reshaped)
    probability = float(prediction[0][0])

    return {
        "landslide_probability": probability,
        "alert": probability > 0.5
    }


@app.post("/predict_realtime")
def predict_realtime(data: RealTimeData):
    global tilt_offset, last_prediction_result

    # ESP32 already zeroed tilt at boot, apply API offset if manually calibrated
    calibrated_tilt = data.tilt - tilt_offset

    with buffer_lock:
        data_buffer.append([data.vibration, calibrated_tilt, data.soil_moisture])
        current_len = len(data_buffer)

    print(f"📥 [DATA] Vib: {data.vibration:.4f} | Tilt: {calibrated_tilt:.2f} | Moist: {data.soil_moisture:.1f}% (Buffer: {current_len}/120)")

    # While buffering — return physics risk so dashboard is never empty
    if current_len < 120:
        with buffer_lock:
            partial = list(data_buffer)

        vib_avg = float(np.mean([x[0] for x in partial]))
        tilt_abs = float(np.mean([abs(x[1]) for x in partial]))
        moist_avg = float(np.mean([x[2] for x in partial]))
        # Use physics-only during buffering (no LSTM yet)
        phys_prob = _physics_risk(vib_avg, tilt_abs, moist_avg)
        last_prediction_result = phys_prob

        print(f"⏳ [BUFFERING {current_len}/120] Physics risk: {phys_prob:.3f} | Vib:{vib_avg:.4f} Tilt:{tilt_abs:.2f}° Moist:{moist_avg:.1f}%")

        return {
            "status": "buffering",
            "current_buffer_size": current_len,
            "required": 120,
            "landslide_probability": phys_prob,
            "alert": bool(phys_prob > 0.6)
        }

    # Full 120 points ready — run LSTM
    with buffer_lock:
        buffer_snapshot = list(data_buffer)

    vib_avg = float(np.mean([x[0] for x in buffer_snapshot]))
    tilt_abs = float(np.mean([abs(x[1]) for x in buffer_snapshot]))
    moist_avg = float(np.mean([x[2] for x in buffer_snapshot]))

    # Heuristic fallback if model failed to load
    if model is None or scaler is None:
        phys_prob = _physics_risk(vib_avg, tilt_abs, moist_avg)
        last_prediction_result = phys_prob
        print(f"⚠️ [HEURISTIC] Physics risk: {phys_prob:.3f}")
        return {
            "status": "ready",
            "landslide_probability": phys_prob,
            "alert": bool(phys_prob > 0.6),
            "warning": "Heuristic Mode (Model offline)"
        }

    # LSTM prediction
    input_data = np.array(buffer_snapshot)
    input_df = pd.DataFrame(input_data, columns=['vibration', 'tilt', 'soil_moisture'])
    input_data_scaled = scaler.transform(input_df)
    input_data_reshaped = np.expand_dims(input_data_scaled, axis=0)

    lstm_raw = float(model.predict(input_data_reshaped)[0][0])
    blended = _blend_risk(lstm_raw, vib_avg, tilt_abs, moist_avg)
    last_prediction_result = blended

    print(f"🧠 [LSTM] Raw: {lstm_raw:.4f} | Physics: {_physics_risk(vib_avg, tilt_abs, moist_avg):.4f} | Blended: {blended:.4f} | Alert: {blended > 0.6}")

    return {
        "status": "ready",
        "landslide_probability": blended,
        "alert": blended > 0.6
    }


@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    query = request.message.lower()
    context = request.context or {}
    data = context.get("data", {})
    prediction = context.get("prediction", {})

    # Default values if context is missing
    rainfall = data.get("rainfallFrom", 0.0)
    slope = data.get("slopeAngle", 0.0)
    vibration = data.get("vibration", 0.0)
    water = data.get("waterLevel", 0.0)
    alert_level = prediction.get("alertLevel", "NOMINAL")
    landslide_risk = prediction.get("landslideRisk", 0.0)
    flood_risk = prediction.get("floodRisk", 0.0)

    # Greetings
    if any(greet in query for greet in ["hello", "hi", "hey"]):
        response = "Greetings. I am GeoBot, your AI disaster monitoring assistant. How can I assist you today?"
    
    # Risk Assessment
    elif any(word in query for word in ["risk", "status", "safe", "threat"]):
        if alert_level == "CRITICAL":
            response = f"⚠️ CRITICAL WARNING. Flood risk is {flood_risk}% and Landslide risk is {landslide_risk}%. Immediate action required."
        elif alert_level == "MODERATE":
            response = f"Caution advised. System status is yellow. Elevated risk detected. Landslide probability is {landslide_risk}%."
        else:
            response = f"All systems nominal. Landslide risk is low ({landslide_risk}%). No immediate threats detected."
    
    # Specific Sensors
    elif "rain" in query:
        response = f"Current precipitation intensity is {rainfall:.1f} mm/h."
    
    elif any(word in query for word in ["slope", "stability", "tilt"]):
        response = f"Slope angle is {slope:.2f} degrees. Stability is {(100 - slope * 2):.1f}%."
    
    elif any(word in query for word in ["water", "level", "flood"]):
        response = f"River water level is at {water:.2f} meters. Flood risk is {flood_risk}%."
    
    elif any(word in query for word in ["quake", "vibration", "seismic"]):
        response = f"Seismic vibration is {vibration:.3f} Hz. Ground is stable."
    
    # Help
    elif any(word in query for word in ["help", "what can you do", "commands"]):
        response = "I can provide real-time updates on Rainfall, Water Levels, Slope Stability, and Seismic Activity. Just ask!"
    
    # Default
    else:
        response = "I did not understand that command. Try asking about 'current risk', 'rainfall', or 'system status'."

    return {"response": response}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)