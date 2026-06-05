# pyrefly: ignore [missing-import]
import numpy as np
import tensorflow as tf
from utils import DataLoader
from model import create_model
import matplotlib.pyplot as plt
import joblib

def train():
    # 1. Load and Preprocess Data
    loader = DataLoader("../datasets/sensor_data.csv", sequence_length=30)
    X_train, X_test, y_train, y_test = loader.get_train_test_split()

    print(f"Training Data Shape: {X_train.shape}")
    print(f"Test Data Shape: {X_test.shape}")

    # 2. Create Model
    model = create_model(input_shape=(X_train.shape[1], X_train.shape[2]))
    model.summary()

    # 3. Train
    history = model.fit(
        X_train, y_train,
        epochs=20,
        batch_size=32,
        validation_split=0.1,
        verbose=1
    )

    # 4. Evaluate
    loss, accuracy = model.evaluate(X_test, y_test)
    print(f"Test Loss: {loss}")
    print(f"Test Accuracy: {accuracy}")

    # 5. Save Model
    model.save("landslide_model.h5")
    print("Model saved to landslide_model.h5")
    
    # Save Scaler for future inference
    joblib.dump(loader.scaler, "scaler.pkl")
    print("Scaler saved to scaler.pkl")

    # 6. Plot Results
    # Plot Accuracy
    plt.figure(figsize=(10, 6))
    plt.plot(history.history['accuracy'], label='Train Accuracy', color='#00ffcc')
    plt.plot(history.history['val_accuracy'], label='Validation Accuracy', color='#ff3366')
    plt.title('Model Accuracy')
    plt.ylabel('Accuracy')
    plt.xlabel('Epoch')
    plt.legend(loc='lower right')
    plt.grid(True, alpha=0.3)
    plt.savefig('accuracy_graph.png')
    print("Accuracy graph saved as accuracy_graph.png")

    # Plot Loss
    plt.figure(figsize=(10, 6))
    plt.plot(history.history['loss'], label='Train Loss', color='#00ffcc')
    plt.plot(history.history['val_loss'], label='Validation Loss', color='#ff3366')
    plt.title('Model Loss')
    plt.ylabel('Loss')
    plt.xlabel('Epoch')
    plt.legend(loc='upper right')
    plt.grid(True, alpha=0.3)
    plt.savefig('loss_graph.png')
    print("Loss graph saved as loss_graph.png")

if __name__ == "__main__":
    train()
