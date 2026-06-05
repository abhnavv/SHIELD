# Landslide Prediction Project - Setup and Validation Guide

This guide provides step-by-step instructions to set up, run, and validate the Landslide Prediction project on a new system.

## 1. Prerequisites
- **Python 3.8+** installed (Verify with `python --version`).
- **Git** (optional, if cloning from a repository).

## 2. Project Setup

### Option A: Clone Repository
If the project is hosted, clone it:
```bash
git clone <repository-url>
cd landslide_prediction
```

### Option B: Use Provided Files
Ensure you have the following files in your project directory:
- `api.py`
- `data_generator.py`
- `train.py`
- `utils.py`
- `requirements.txt`
- `README.md`

## 3. Environment Setup (Recommended)
It is best practice to use a virtual environment.

1. Create a virtual environment:
   ```bash
   python -m venv venv
   ```
2. Activate the virtual environment:
   - **Windows:**
     ```bash
     .\venv\Scripts\activate
     ```
   - **macOS/Linux:**
     ```bash
     source venv/bin/activate
     ```

## 4. Install Dependencies
Install the required Python packages using `pip`:

```bash
pip install -r requirements.txt
```

## 5. run and Validate the System

Follow these steps in order to validation the entire pipeline.

### Step 1: Generate Synthetic Data
Run the data generator to create the dataset (`sensor_data.csv`):

```bash
python data_generator.py
```
**Validation:** Check that `sensor_data.csv` is created in the project directory.

### Step 2: Train the Model
Train the LSTM model using the generated data:

```bash
python train.py
```
**Validation:**
- The script should complete without errors.
- Verify that `landslide_model.h5` (the model) and `scaler.pkl` (the data scaler) are created.

### Step 3: Run the API Server
Start the FastAPI server to serve predictions:

```bash
python api.py
```
*Alternatively, use uvicorn directly:* `uvicorn api:app --reload`

**Validation:**
- You should see output indicating the server is running (e.g., `Uvicorn running on http://0.0.0.0:8000`).

### Step 4: Test the API
Open a new terminal (keep the API running) and test the endpoint.

**Health Check:**
Open your browser to [http://localhost:8000/](http://localhost:8000/). You should see:
```json
{"message": "Landslide Prediction API is running"}
```

**Prediction Test (using curl):**
```bash
curl -X 'POST' \
  'http://localhost:8000/predict' \
  -H 'Content-Type: application/json' \
  -d '{
  "vibration": [0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1, 0.2, 0.1, 0.1],
  "tilt": [0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.01, 0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.01, 0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.01, 0.02, 0.01, 0.01],
  "soil_moisture": [0.4, 0.41, 0.4, 0.4, 0.41, 0.4, 0.4, 0.41, 0.4, 0.4, 0.4, 0.41, 0.4, 0.4, 0.41, 0.4, 0.4, 0.41, 0.4, 0.4, 0.4, 0.41, 0.4, 0.4, 0.41, 0.4, 0.4, 0.41, 0.4, 0.4]
}'
```
*Note: The API requires sequences of length 30 for each sensor.*


## 6. Simulating a Landslide Event

To verify that the model detects dangerous conditions, you need to provide data that mimics a landslide precursor.

### Key Indicators
Change the values in your JSON data to these ranges:
- **Vibration:** High variance, mean around **0.6 - 0.8** (Normal is ~0.02).
- **Tilt:** Significant shift, around **15.0** (Normal is ~0.0).
- **Soil Moisture:** High saturation, around **85 - 95%** (Normal is ~40%).

### Using the Provided Test File
A file `landslide_data.json` has been created with these hazardous values.

Run the prediction:
```powershell
curl.exe -X POST "http://localhost:8000/predict" -H "Content-Type: application/json" -d "@landslide_data.json"
```

**Expected Output:**
```json
{
  "landslide_probability": 0.999...,
  "alert": true
}
```

## Troubleshooting
- **Missing dependencies:** Ensure the virtual environment is activated and `pip install` completed successfully.
- **Model not found:** Ensure you ran `train.py` before starting `api.py`.

