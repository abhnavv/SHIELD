# Prediction System Documentation

## Overview
The dashboard uses a real-time LSTM (Long Short-Term Memory) neural network to predict landslide risks based on sensor data. The system follows a **Producer-Consumer** architecture where the hardware (ESP32) pushes data to the backend, and the frontend dashboard pulls processed results.

## System Architecture

```mermaid
graph LR
    ESP32[ESP32 Hardware] -- POST /predict_realtime --> API[FastAPI Backend]
    API -- Load --> Model[LSTM Model .h5]
    API -- Update --> State[Shared State]
    Frontend[React Dashboard] -- GET /live-data --> API
    State -- Serve --> Frontend
```

## Data Flow

### 1. Data Ingestion (ESP32 -> Backend)
*   **Endpoint:** `POST /predict_realtime`
*   **Payload:**
    ```json
    {
      "vibration": float,
      "tilt": float,
      "soil_moisture": float
    }
    ```
*   **Process:**
    1.  The backend appends the new reading to a rolling buffer (`deque`), maintaining the last 30 data points.
    2.  **Prediction Trigger:** Once the buffer has 30 readings, the model performs a prediction.
    3.  The result (`landslideRisk`) and current sensor data are stored in a global variable and history log.

### 2. Live Updates (Backend -> Frontend)
*   **Endpoint:** `GET /live-data`
*   **Frequency:** Polled every 2 seconds by the dashboard.
*   **Response:**
    *   **Current Metrics:** Raw sensor values (vibration, tilt, soil moisture).
    *   **Derived Metrics:** Rain forecast, water level, etc. (calculated based on sensor inputs).
    *   **Prediction:** The most recent landslide risk score calculated by the ingestion process.

## Prediction Model Logic

### Model Architecture
The prediction is powered by a TensorFlow/Keras LSTM model trained to recognize patterns in temporal sensor data.

*   **Input:** Sequence of 30 time-steps of 3 features:
    1.  **Vibration** (Seismic activity)
    2.  **Tilt** (Slope instability)
    3.  **Soil Moisture** (Saturation levels)
*   **Preprocessing:** Data is scaled using a `MinMaxScaler` (saved as `scaler.pkl`) before being fed into the model.
*   **Structure:**
    *   LSTM Layer (50 units)
    *   Dropout (0.2)
    *   LSTM Layer (50 units)
    *   Dense Layer (25 units, ReLU)
    *   Output Layer (1 unit, Sigmoid)

### Risk Calculation
The model outputs a probability value (0 to 1), which is mapped to alert levels:

| Probability (Risk) | Alert Level | Status Indicator |
| :--- | :--- | :--- |
| **> 80%** | **CRITICAL** | Red / Sirens |
| **> 50%** | **MODERATE** | Orange / Warning |
| **<= 50%** | **NOMINAL** | Green / Safe |

## Derived Metrics
Some metrics displayed on the dashboard are derived mathematically from the core sensor inputs to simulate environmental conditions:

*   **Flood Risk:** Calculated primarily from soil moisture levels (`(moisture - 40) * 1.5`).
*   **Water Level:** Estimated based on vibration/seismic activity.
*   **Rainfall:** Estimated based on soil moisture trends.

## Integration Details
*   **Backend File:** `backend/lstm/api.py`
*   **Frontend Context:** `frontend/src/context/SensorContext.tsx`
*   **Model File:** `backend/lstm/landslide_model.h5`

## Simulation Mode (Mock Data)
When using `espMock.ino` (no physical sensors), the firmware runs a **300-second (5-minute) simulation loop** to demonstrate all alert states:

*   **0s - 150s (SAFE):** Low vibration (~0.02g), Low tilt (<1°). Status: `NOMINAL`.
*   **150s - 225s (WARNING):** Vibration increases (~0.4g), Moisture rises. Status: `MODERATE`.
*   **225s - 300s (DANGER):** High vibration (>0.7g), High tilt (>15°). Status: `CRITICAL`.

This cycle repeats every 5 minutes (`time % 300`), allowing for longer observation periods of each state.
