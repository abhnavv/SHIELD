# IoT-Based Landslide Prediction System using LSTM

## 1. Project Overview
This project presents a real-time Landslide Early Warning System (LEWS). It utilizes an **ESP32** microcontroller to gather environmental data (Vibration, Tilt, and Soil Moisture) and transmits it to a central server. A pre-trained **Long Short-Term Memory (LSTM)** neural network processes this time-series data to predict landslide probabilities. The system features a live **Web Dashboard** for real-time monitoring and alerting.

### Key Features
- **Real-Time Monitoring**: Live visualization of sensor data.
- **AI-Powered Prediction**: Deep Learning (LSTM) model to detect temporal patterns indicative of landslides.
- **Early Warning**: Automated "DANGER" alerts when probability thresholds are crossed.
- **Scalable Architecture**: Decoupled Data Collection (ESP32) and Processing (Python API) layers.

---

## 2. Resources Used

### Hardware
- **Sensors Simulated**:
  - **Vibration Sensor** (e.g., SW-420 or Piezo): Measures ground tremors.
  - **Tilt Sensor** (e.g., MPU6050): Detects changes in slope angle.
  - **Soil Moisture Sensor**: Measures saturation levels.
- **Microcontroller**: ESP32 Dev Module (Wi-Fi enabled).
- **Status Indicators**: LED (Red/Green) for local alerts.

### Software Stack
- **Firmware**: C++ (Arduino Framework).
- **Backend API**: Python 3.8+, FastAPI, Uvicorn.
- **Machine Learning**: TensorFlow/Keras, Scikit-Learn (Scaler).
- **Frontend Dashboard**: HTML5, CSS3, Chart.js.

---

## 3. How It Works

1.  **Data Acquisition**: The ESP32 reads raw values from the sensors every second.
2.  **Transmission**: Data is formatted as a JSON object and sent via HTTP POST to the local Python Server.
3.  **Buffering**: The server buffers incoming data into a sliding window (Sequence Length = 30 seconds).
4.  **Prediction**: Once the buffer is full, the LSTM model analyzes the 30-second sequence to compute the probability of a landslide.
5.  **Visualization**: The Web Dashboard polls the server to update graphs and display the current Risk Status (SAFE/DANGER).

---

## 4. Installation & Setup

### Prerequisites
- **Python 3.8+**: [Download Here](https://www.python.org/downloads/)
- **Arduino IDE**: [Download Here](https://www.arduino.cc/en/software)

### Step 1: Clone the Project
Download the project files to your computer.
```bash
# Example if using git
git clone https://github.com/yourusername/landslide-prediction.git
cd landslide-prediction
```

### Step 2: Backend Setup (Python)

**On Linux / macOS:**
```bash
# 1. Create a virtual environment
python3 -m venv venv

# 2. Activate it
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Enter backend directory
cd backend
```

**On Windows:**
```powershell
# 1. Create a virtual environment
python -m venv venv

# 2. Activate it
.\venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Enter backend directory
cd backend
```

### Step 3: Hardware Setup (ESP32)

1.  Open `firmware/espMock/espMock.ino` in the **Arduino IDE**.
2.  Install the **ESP32 Board Manager** if you haven't (Board Manager > Search "esp32").
3.  **Configure Network**:
    -   Find your computer's hostname:
        -   Linux/Mac: Run `hostname` in terminal.
        -   Windows: Type `hostname` in Command Prompt.
    -   Update the code in `espMock.ino`:
        ```cpp
        const char *ssid = "YOUR_WIFI_NAME";
        const char *password = "YOUR_WIFI_PASSWORD";
        
        // Use your computer's hostname here
        const char *serverHostname = "your-hostname"; 
        // Example: "adivs-aspire-7"
        ```
    -   *Note: This system uses mDNS to automatically find your computer's IP address, so you don't need to update the code every time your router assigns a new IP.*

4.  Connect your ESP32 via USB and click **Upload**.

---

## 5. Running the Project

### 1. Start the Server
Make sure you are in the project root folder (`SHEILDv1`) and your virtual environment is active.

```bash
uvicorn backend.api:app --host 0.0.0.0 --port 8000
```
*You should see output: `Uvicorn running on http://0.0.0.0:8000`*

### 2. Launch the Dashboard
Open your web browser and navigate to:
**[http://localhost:8000/dashboard](http://localhost:8000/dashboard)**

### 3. Power the ESP32
-   Power up the ESP32.
-   Watch the Dashboard. You will see "BUFFERING" initially.
-   After 30 seconds, the graph will populate, and the system will show "SAFE" or "DANGER".

---

## 6. Simulation & Data Generation

### Generating Training Data
The system relies on synthetic data for training the LSTM model. To regenerate the dataset:
```bash
python backend/data_generator.py
```
This will create `datasets/sensor_data.csv`.

### Simulating an ESP32 (Software Mode)
If you don't have the hardware ready, you can verify the API using the test script which simulates concurrent requests:
```bash
python test_fixes.py
```
*(Note: Ensure the server is running first)*


---

## 7. Troubleshooting
-   **Dashboard says "OFFLINE"**: Ensure the server is running (`uvicorn ...`).
-   **ESP32 not connecting**: Check if your PC and ESP32 are on the **same Wi-Fi**. Check firewall settings allow port 8000.
