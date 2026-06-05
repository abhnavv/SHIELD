import os
import tensorflow as tf
import joblib
import pandas as pd
import numpy as np

script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, "landslide_model.h5")
scaler_path = os.path.join(script_dir, "scaler.pkl")

print(f"TensorFlow version: {tf.__version__}")

try:
    print(f"Loading model from {model_path}...")
    model = tf.keras.models.load_model(model_path)
    print("SUCCESS: Model loaded successfully.")
    
    print(f"Loading scaler from {scaler_path}...")
    scaler = joblib.load(scaler_path)
    print("SUCCESS: Scaler loaded successfully.")
    
    # Test prediction
    test_input = np.zeros((1, 30, 3))
    pred = model.predict(test_input)
    print(f"Test prediction: {pred}")
    
except Exception as e:
    print(f"FAILURE: Error: {e}")
    import traceback
    traceback.print_exc()
