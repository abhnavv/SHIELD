# Landslide Prediction Model Walkthrough

I have successfully built and trained an LSTM model to predict landslides using synthetic sensor data.

## Features Implemented
- **Synthetic Data Generator**: Creates realistic time-series data for vibration, tilt, and soil moisture sensors ([data_generator.py](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/data_generator.py)).
- **Data Pipeline**: Loading, preprocessing, and sequence creation logic ([utils.py](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/utils.py)).
- **LSTM Model**: A deep learning model built with TensorFlow/Keras to detect hazardous patterns ([model.py](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/model.py)).
- **Training Script**: Automates training, evaluation, and model saving ([train.py](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/train.py)).
- **Inference API**: A FastAPI service to expose predictions to your frontend dashboard ([api.py](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/api.py)).

## Verification Results
- **Model Training**: The model was trained for 20 epochs.
- **Artifacts Created**:
    - [landslide_model.h5](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/landslide_model.h5): The trained model file.
    - [scaler.pkl](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/scaler.pkl): The scaler used for normalization (crucial for consistent inference).
    - [sensor_data.csv](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/sensor_data.csv): The generated dataset.
- **API Verification**: Tested `POST /predict` with synthetic input. Response: `landslide_probability` and `alert` status returned successfully.

## How to Use

### 1. Run the API
Start the prediction service:
```bash
uvicorn api:app --reload
```
The API will be available at `http://localhost:8000`.

### 2. Make a Prediction
Send a POST request to `/predict` with the last 30 time steps of sensor data:
```json
{
  "vibration": [0.01, 0.02, ...],
  "tilt": [0.5, 0.6, ...],
  "soil_moisture": [30.0, 30.5, ...]
}
```

### 3. Retrain on Real Data
When you have real data:
1. Replace [sensor_data.csv](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/sensor_data.csv) or modify `DataLoader.load_data()` in [utils.py](file:///C:/Users/USER/.gemini/antigravity/scratch/landslide_prediction/utils.py).
2. Run `python train.py` to retrain the model.
