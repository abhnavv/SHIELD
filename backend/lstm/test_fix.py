import os
import tensorflow as tf
import h5py

script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, "landslide_model.h5")

print(f"TF Version: {tf.__version__}")

try:
    print("Trying load_model with compile=False...")
    model = tf.keras.models.load_model(model_path, compile=False)
    print("✅ Success with compile=False!")
    model.summary()
except Exception as e:
    print(f"❌ Failed with compile=False: {e}")
    
    try:
        print("Trying to strip quantization_config from h5...")
        with h5py.File(model_path, 'r+') as f:
            if 'model_config' in f.attrs:
                config = f.attrs['model_config']
                # Typically this is a JSON string. We could try to modify it here.
                print("Model config found, but modification is risky.")
    except Exception as e2:
        print(f"❌ Failed h5 inspect: {e2}")
