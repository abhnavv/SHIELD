# SHIELD Project: LSTM-to-Dashboard Integration Documentation

This report outlines the "bridge" between the AI Neural Core and the Frontend Dashboard, detailing how real-time predictions are served and visualized.

---

## 🌉 The Integration Architecture

HELD uses a decoupled architecture where the AI engine and the User Interface communicate over a RESTful API layer.

### **Key Components**
- **Neural Core (Backend)**: A Python FastAPI server processing sensor sequences.
- **State Bridge (Frontend)**: A React Context Provider (`SensorContext`) managing global sensor state.
- **Communication Protocol**: Standard HTTP JSON polling for real-time updates.

---

## 🛠️ Backend API Implementation (FastAPI)

The backend acts as the data aggregator and inference engine.

### **Integration Endpoints**
- **`/live-data`**: The primary data feed. It returns a merged object containing the latest raw sensor metrics and the current AI-calculated risk levels.
- **`/history`**: Provides a historical log (up to 1,000 entries) used by the dashboard to populate trend charts instantly upon page load.
- **`/predict_realtime`**: The entry point for sensor data. It manages a **sliding window of 30 samples**, which is the required sequence length for the LSTM model.

---

## ⚛️ Frontend Context Bridge (`SensorContext`)

The frontend uses the **React Context API** to ensure that data is consistent across all pages and components.

### **Data Lifecycle**
1. **Initial Hydration**: On mount, the dashboard calls `/history` to populate the background charts with historical context.
2. **Real-time Polling**: A `setInterval` loop triggers every **2000ms**, fetching the latest state from the `/live-data` endpoint.
3. **Reactive Updates**: The `SensorProvider` updates the `liveData` and `livePrediction` states, which automatically re-renders gauges, maps, and status banners across the application.

---

## 🔄 Sequence Management & Inference

The integration ensures that the "time-aware" nature of the LSTM model is preserved.

| Step | Process | Responsibility |
| :--- | :--- | :--- |
| **1. Ingestion** | Raw data (Vibration, Tilt, Moisture) is POSTed to the API. | ESP32 / Simulator |
| **2. Buffering** | Data is added to a `deque(maxlen=30)`. | Backend logic |
| **3. Inference** | Once 30 samples are ready, the model predicts the risk. | TensorFlow |
| **4. Consumption** | The dashboard polls and receives the updated probability. | Next.js Context |
| **5. Feedback** | The UI triggers the **Global Alert System** if risk exceeds 80%. | Frontend Banner |

---

## 🛠️ Summary Matrix for Integration Lead

| Feature | Implementation | Location |
| :--- | :--- | :--- |
| **API Server** | FastAPI (Uvicorn) | `backend/lstm/api.py` |
| **Model Loader** | Keras / TensorFlow | `backend/lstm/api.py` (line 38) |
| **Polling Loop** | React `useEffect` | `SensorContext.tsx` (line 123) |
| **Data Types** | TypeScript Interfaces | `SensorContext.tsx` (line 6-29) |
| **CORS Policy** | Middleware (`"*"`) | `backend/lstm/api.py` (line 25) |
