# SHIELD Project: Technical Documentation for Adidev

This report provides a deep dive into the **LSTM Neural Model** and the **Hardware-to-AI (ESP32 to Python)** interaction protocols.

---

## 🧠 LSTM Neural Model Interaction

The SHIELD predictive engine uses a specialized Recurrent Neural Network (RNN) architecture to process temporal sensor data.

### **Model Architecture**
- **Type**: Stacked LSTM (Long Short-Term Memory).
- **Layers**:
    1. **LSTM (Input)**: 50 units with `return_sequences=True`.
    2. **Dropout**: 20% spatial dropout to prevent overfitting.
    3. **LSTM (Inner)**: 50 units with `return_sequences=False`.
    4. **Dense (Hidden)**: 25 units with ReLU activation.
    5. **Dense (Output)**: 1 unit with Sigmoid activation (Binary Probability: 0.0 to 1.0).
- **Inference Pattern**: The model requires an input shape of `(batch_size, 30, 3)`, where **30** represents the timestamp sequence and **3** represents the features (Vibration, Tilt, Moisture).

---

## 📟 ESP32 to LSTM Interaction (Hardware Bridge)

The interaction between the IoT nodes and the AI engine is handled via an asynchronous HTTP bridge.

### **Data Flow Protocol**
1. **Sensor Acquisition**: The ESP32 samples Vibration (Seismic), Tilt (Accelerometer), and Soil Moisture (Capacitive) sensors.
2. **Payload Construction**: Data is bundled into a JSON object:
    ```json
    {
      "vibration": 0.024,
      "tilt": 1.25,
      "soil_moisture": 42.5
    }
    ```
3. **Transmission**: The ESP32 makes an HTTP POST request to the `/predict_realtime` endpoint of the Python FastAPI server.

### **Interaction States**
- **Buffering State**: The API responds with `{"status": "buffering"}` while it accumulates the first 30 samples received from the ESP32.
- **Inference State**: Once the 30th sample is received, the API triggers the LSTM model and responds to the ESP32 with the calculated risk probability and binary alert status.

---

## 🛠️ Preprocessing & Normalization

Data must be transformed before it interacts with the neural weights.

- **Scaler**: Uses a `MinMaxScaler` fitted on historical training data (`scaler.pkl`).
- **Input Transformation**:
    1. Raw JSON values are converted to a NumPy array.
    2. Values are scaled between 0 and 1.
    3. Data is reshaped into a 3D tensor `(1, 30, 3)` for model consumption.

---

## 🛠️ Summary Matrix for Adidev

| Integration Layer | Technology | Primary File/Logic | Role |
| :--- | :--- | :--- | :--- |
| **Micro-Controller**| C++ (Arduino/ESP) | `firmware/espFinal/` | Data Source |
| **Communication** | HTTP / JSON | `api.py` (predict_realtime) | Data Bridge |
| **Preprocessing** | Scikit-Learn | `utils.py` (DataLoader) | Data Normalization |
| **Neural Core** | TensorFlow/Keras | `model.py` (create_model) | Inference Logic |
| **Storage** | Deque (RAM) | `api.py` (data_buffer) | Sequence Management |
