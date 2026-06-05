# SHIELD Project: Technical Documentation for Sreehari

This report provides a detailed overview of the Sensor Analytics modules, specifically focusing on **Vibration**, **Rainfall**, and **Soil Moisture** sensors within the SHIELD project.

---

## 🏗️ Vibration Monitoring (Seismic Analysis)

The vibration monitoring system detects micro-tremors and seismic shifts that often precede ground failure.

### **Implementation Details**
- **Backend Source**: Raw frequency data (Hz) received via the ESP32 simulator or physical hardware.
- **Processing**:
    - **LSTM Input**: Vibration is one of the three primary features for the neural model.
    - **Derivative Metrics**: The API uses vibration intensity to estimate a simulated `waterLevel` (Impact factor: `2.5 + (vibration * 5)`).
- **Thresholds**:
    - **Nominal**: 0.01 - 0.05 Hz (Background noise).
    - **Critical**: > 0.5 Hz (Significant seismic event detected).

### **Frontend Visualization**
- **Component**: `VibrationPage` (`/sensors/vibration`)
- **Visuals**: Real-time waveform chart using `Recharts` (`LineChart`).
- **Icons**: `Activity`, `AlertTriangle`.

---

## 🌧️ Rainfall & Precipitation

Rainfall data is derived and analyzed to correlate water input with soil saturation and landslide probability.

### **Implementation Details**
- **Backend Logic**: In the current simulation, rainfall is derived from Soil Moisture to ensure data consistency during hazard scenarios.
    - **Formula**:
        - `rainfallFrom` = `max(0, soilMoisture - 30) * 2`
        - `rainfallTo` = `max(0, soilMoisture - 25) * 2.5`
- **Frontend Visualization**:
    - **Component**: `RainfallPage` (`/sensors/rainfall`)
    - **Visuals**: Precipitation accumulation charts and risk correlation indicators.
    - **Icons**: `CloudRain`, `Droplets`.

---

## 💧 Soil Moisture (Hydro-Saturation)

Soil moisture monitoring measures the water content in the soil, which is a critical trigger for landslide events.

### **Implementation Details**
- **Backend Source**: Percentage saturation data from IoT nodes.
- **Processing**:
    - **LSTM Input**: Critical feature for the sequence-aware prediction model.
    - **Risk Mapping**: High moisture (80%+) triggers a sharp increase in the calculated `floodRisk` in the API.
- **Thresholds**:
    - **Normal**: 20% - 60% (Healthy soil drainage).
    - **Critical**: 80% - 100% (Saturated soil / Liquefaction risk).

### **Frontend Visualization**
- **Component**: `MoisturePage` (`/sensors/moisture`)
- **Visuals**: Hydro-saturation levels, depth analysis, and percentage gauges.
- **Icons**: `Droplets`, `Thermometer` (relative humidity context).

---

## 🛠️ Summary Matrix for Sreehari

| Module | Unit | Backend Logic Location | Frontend Component |
| :--- | :--- | :--- | :--- |
| **Vibration** | Hz | `api.py` (line 166, 181) | `VibrationPage.tsx` |
| **Rainfall** | mm | `api.py` (line 121, 122) | `RainfallPage.tsx` |
| **Soil Moisture**| % | `api.py` (line 118, 132) | `MoisturePage.tsx` |
