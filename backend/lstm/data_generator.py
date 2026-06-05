import pandas as pd
import numpy as np

def generate_synthetic_data(num_samples=8000):
    """
    Generates synthetic sensor data calibrated to REAL ESP32 MPU6050 sensor output.

    ESP32 sensor physics:
      - vibration = abs(ax) / 16384.0  → unit: g-force (0.0 to ~1.0)
        At rest: 0.01–0.04 g (gravity noise)
        Vibration event: 0.08–0.30 g
        Strong seismic: > 0.30 g
      - tilt = atan2(ax, az) * 180/PI → degrees
        Stable slope: 0°–10°
        Significant shift: 10°–25°
        Critical: > 25°
      - soil_moisture = 0–100% (mapped from ADC)
        Dry: 20–45%
        Wet: 45–70%
        Saturated (hazard): > 70%

    Landslide label = 1 if: high vibration AND high tilt AND high moisture together.
    """
    np.random.seed(42)

    vibration = []
    tilt = []
    moisture = []
    labels = []

    while len(labels) < num_samples:
        # 20% chance of hazard block (realistic — landslides are rare events)
        is_hazard = np.random.random() < 0.20
        block_len = np.random.randint(60, 150)  # match ~120 step window

        if is_hazard:
            # --- HAZARD: high vibration + significant tilt + saturated soil ---
            vib_block = np.random.normal(loc=0.18, scale=0.06, size=block_len)
            vib_block = np.abs(vib_block)  # always positive g-force

            tilt_block = np.random.normal(loc=18.0, scale=5.0, size=block_len)

            moist_block = np.random.uniform(low=70.0, high=95.0, size=block_len)
            label_block = np.ones(block_len)
        else:
            # --- NORMAL: small vibration, stable tilt, moderate moisture ---
            # Sub-type A: Perfectly stable
            if np.random.random() < 0.5:
                vib_block = np.random.normal(loc=0.02, scale=0.008, size=block_len)
                tilt_block = np.random.normal(loc=2.0, scale=1.5, size=block_len)
                moist_block = np.random.uniform(low=20.0, high=50.0, size=block_len)
            # Sub-type B: Mildly elevated (warning zone — still NOMINAL)
            else:
                vib_block = np.random.normal(loc=0.05, scale=0.015, size=block_len)
                tilt_block = np.random.normal(loc=7.0, scale=2.0, size=block_len)
                moist_block = np.random.uniform(low=45.0, high=68.0, size=block_len)

            vib_block = np.abs(vib_block)
            label_block = np.zeros(block_len)

        vibration.extend(vib_block)
        tilt.extend(tilt_block)
        moisture.extend(moist_block)
        labels.extend(label_block)

    # Trim
    vibration = np.array(vibration[:num_samples])
    tilt = np.array(tilt[:num_samples])
    moisture = np.array(moisture[:num_samples])
    labels = np.array(labels[:num_samples])

    df = pd.DataFrame({
        'timestamp': pd.date_range(start='2024-01-01', periods=num_samples, freq='s'),
        'vibration': vibration,
        'tilt': tilt,
        'soil_moisture': moisture,
        'landslide': labels
    })

    # Smooth for realism (rolling window)
    df['vibration'] = df['vibration'].rolling(window=3, min_periods=1).mean()
    df['tilt'] = df['tilt'].rolling(window=5, min_periods=1).mean()
    df['soil_moisture'] = df['soil_moisture'].rolling(window=10, min_periods=1).mean()

    label_counts = df['landslide'].value_counts()
    print(f"[DATA GEN] Normal: {label_counts.get(0.0, 0)} | Hazard: {label_counts.get(1.0, 0)}")
    print(f"[DATA GEN] Vib range: {df['vibration'].min():.4f} – {df['vibration'].max():.4f} g")
    print(f"[DATA GEN] Tilt range: {df['tilt'].min():.1f}° – {df['tilt'].max():.1f}°")
    print(f"[DATA GEN] Moisture range: {df['soil_moisture'].min():.1f}% – {df['soil_moisture'].max():.1f}%")

    return df


if __name__ == "__main__":
    print("Generating ESP32-calibrated synthetic data...")
    df = generate_synthetic_data()
    import os
    script_dir = os.path.dirname(os.path.abspath(__file__))
    output_file = os.path.join(script_dir, "../datasets/sensor_data.csv")
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    df.to_csv(output_file, index=False)
    print(f"Data saved to {output_file}")
    print(df.head(10))
