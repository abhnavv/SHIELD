import h5py
import json
import os

script_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(script_dir, "landslide_model.h5")
backup_path = os.path.join(script_dir, "landslide_model.h5.bak")

# Backup
if not os.path.exists(backup_path):
    import shutil
    shutil.copy2(model_path, backup_path)

try:
    with h5py.File(model_path, 'r+') as f:
        if 'model_config' in f.attrs:
            config_str = f.attrs['model_config']
            # If it's bytes, decode it
            if isinstance(config_str, bytes):
                config_str = config_str.decode('utf-8')
            
            config = json.loads(config_str)
            
            # Recursively strip quantization_config
            def strip_quant(obj):
                if isinstance(obj, dict):
                    if 'quantization_config' in obj:
                        del obj['quantization_config']
                    for k, v in obj.items():
                        strip_quant(v)
                elif isinstance(obj, list):
                    for item in obj:
                        strip_quant(item)
            
            strip_quant(config)
            
            # Save back
            f.attrs['model_config'] = json.dumps(config).encode('utf-8')
            print("✅ Stripped quantization_config from model_config.")
        else:
            print("❌ No model_config found in attributes.")
except Exception as e:
    print(f"❌ Error during stripping: {e}")
