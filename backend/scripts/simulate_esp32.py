import requests
import time
import random

API_URL = "http://localhost:8000/predict_realtime"

def simulate_esp32():
    print("Starting ESP32 Simulation...")
    print(f"Targeting: {API_URL}")

    # Simulate continuously
    counter = 0
    while True:
        counter += 1
        # Generate some random safe data with slight noise
        data = {
            "vibration": max(0, round(0.02 + random.uniform(-0.01, 0.01), 4)),
            "tilt": max(0, round(0.5 + random.uniform(-0.2, 0.2), 2)),
            "soil_moisture": round(40.0 + random.uniform(-2, 2), 1)
        }

        try:
            response = requests.post(API_URL, json=data)
            print(f"Reading #{counter}: {response.json().get('status', 'PREDICTION READY')}")
        except Exception as e:
            print(f"Error: {e}")
        
        time.sleep(1.0) # 1 reading per second

if __name__ == "__main__":
    simulate_esp32()
