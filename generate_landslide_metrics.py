"""
SHIELD Landslide Detection System - Model Evaluation (Customizable Version)

This is an easier-to-customize version of the evaluation script.
Simply update the CONFIG section below to match your setup.
"""

import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import tensorflow as tf
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, classification_report, roc_curve, auc, roc_auc_score
from sklearn.metrics import precision_recall_curve, accuracy_score, precision_score, recall_score, f1_score
from sklearn.preprocessing import MinMaxScaler
import pickle

# ============================================================================
# ⚙️  CONFIGURATION - CUSTOMIZE THIS SECTION ⚙️
# ============================================================================

CONFIG = {
    # Paths - Update these to match your project structure
    "MODEL_PATH": "backend/lstm/landslide_model.h5",
    "SCALER_PATH": "backend/lstm/scaler.pkl",
    "DATASET_PATH": "backend/datasets/sensor_data.csv",
    "OUTPUT_DIR": ".",  # Where to save plots and reports
    
    # Data Configuration
    "SEQUENCE_LENGTH": 120,  # Number of timesteps in each sequence
    "TEST_SIZE": 0.2,  # 20% for testing, 80% for training
    "RANDOM_STATE": 42,  # For reproducibility
    
    # Feature columns in your CSV (MUST match your data!)
    "SENSOR_FEATURES": {
        "vibration": "vibration",          # Column name for vibration
        "tilt_angle": "tilt_angle",        # Column name for tilt angle
        "soil_moisture": "soil_moisture",  # Column name for soil moisture
    },
    
    # Label configuration
    "LABEL_COLUMN": "label",  # Column with 0/1 or "No Hazard"/"Hazard"
    "LABEL_MAPPING": {
        0: "No Hazard",
        1: "Hazard"
    },
    
    # Visualization settings
    "FIGURE_DPI": 300,  # Higher = better quality, larger file
    "FIGURE_SIZE": (10, 8),  # (width, height) in inches
    "DECISION_THRESHOLD": 0.5,  # Probability threshold for classification
    
    # Colors for plots
    "COLORS": {
        "cm_positive": "RdYlGn_r",  # Confusion matrix colormap
        "roc": "darkorange",
        "pr": "darkgreen",
        "diagonal": "navy",
    },
    
    # Feature normalization (must match training!)
    "NORMALIZATION": "minmax",  # Options: "minmax", "standard"
}

# ============================================================================
# Helper Functions
# ============================================================================

def load_config_and_validate():
    """Load and validate configuration."""
    print("\n" + "="*70)
    print("SHIELD LANDSLIDE DETECTION - MODEL EVALUATION")
    print("="*70)
    print("\n📋 Configuration Loaded:")
    print(f"  • Model: {CONFIG['MODEL_PATH']}")
    print(f"  • Scaler: {CONFIG['SCALER_PATH']}")
    print(f"  • Dataset: {CONFIG['DATASET_PATH']}")
    print(f"  • Sequence Length: {CONFIG['SEQUENCE_LENGTH']}")
    print(f"  • Test Size: {CONFIG['TEST_SIZE']*100:.0f}%")
    
    # Validate paths
    for key, path in [("Model", CONFIG['MODEL_PATH']), 
                      ("Scaler", CONFIG['SCALER_PATH']),
                      ("Dataset", CONFIG['DATASET_PATH'])]:
        if not os.path.exists(path):
            raise FileNotFoundError(f"❌ {key} not found: {path}")
    
    print("\n✓ All configuration files found!")

def load_and_prepare_data(csv_path, feature_cols, label_col, seq_len):
    """Load sensor data and prepare sequences."""
    print("\n📂 Loading sensor data...")
    df = pd.read_csv(csv_path)
    
    # Validate columns
    required_cols = list(feature_cols.values()) + [label_col]
    missing = [col for col in required_cols if col not in df.columns]
    if missing:
        raise ValueError(f"Missing columns: {missing}")
    
    print(f"  • Total records: {len(df)}")
    print(f"  • Features: {list(feature_cols.values())}")
    print(f"  • Label: {label_col}")
    print(f"  • Label distribution:\n{df[label_col].value_counts()}")
    
    return df

def create_sequences(df, scaler, feature_cols, label_col, seq_len):
    """Create sliding window sequences."""
    print(f"\n🔄 Creating sequences (window={seq_len})...")
    
    # Extract features in correct order
    sensor_data = df[[feature_cols['vibration'], feature_cols['tilt_angle'], feature_cols['soil_moisture']]].values
    labels = df[label_col].values
    
    # Normalize
    sensor_normalized = scaler.transform(sensor_data)
    
    # Create sequences
    X, y = [], []
    for i in range(len(sensor_normalized) - seq_len):
        X.append(sensor_normalized[i:i+seq_len])
        y.append(labels[i+seq_len])
    
    X, y = np.array(X), np.array(y)
    print(f"  • Sequences created: {len(X)}")
    print(f"  • Sequence shape: {X.shape}")
    
    return X, y

def plot_confusion_matrix(y_true, y_pred, labels_map, output_dir):
    """Generate confusion matrix."""
    print(f"\n📊 Generating confusion matrix...")
    
    cm = confusion_matrix(y_true, y_pred, labels=sorted(set(y_true)))
    label_names = [labels_map[i] for i in sorted(set(y_true))]
    
    plt.figure(figsize=CONFIG['FIGURE_SIZE'])
    sns.heatmap(cm, annot=True, fmt='d', cmap=CONFIG['COLORS']['cm_positive'],
                xticklabels=label_names, yticklabels=label_names,
                cbar_kws={'label': 'Count'}, annot_kws={'size': 14, 'weight': 'bold'})
    
    plt.title('Confusion Matrix - Landslide Hazard Detection', fontsize=16, fontweight='bold', pad=20)
    plt.ylabel('Actual Label', fontsize=12, fontweight='bold')
    plt.xlabel('Predicted Label', fontsize=12, fontweight='bold')
    plt.tight_layout()
    
    path = os.path.join(output_dir, "confusion_matrix_landslide.png")
    plt.savefig(path, dpi=CONFIG['FIGURE_DPI'], bbox_inches='tight')
    print(f"  ✓ Saved to {path}")
    plt.close()

def plot_roc_curve(y_true, y_pred_prob, output_dir):
    """Generate ROC curve."""
    print(f"\n📈 Generating ROC curve...")
    
    fpr, tpr, _ = roc_curve(y_true, y_pred_prob)
    roc_auc = auc(fpr, tpr)
    
    plt.figure(figsize=CONFIG['FIGURE_SIZE'])
    plt.plot(fpr, tpr, color=CONFIG['COLORS']['roc'], lw=2.5,
             label=f'ROC Curve (AUC={roc_auc:.4f})')
    plt.plot([0, 1], [0, 1], color=CONFIG['COLORS']['diagonal'], lw=2, linestyle='--',
             label='Random Classifier')
    
    plt.xlim([0, 1])
    plt.ylim([0, 1.05])
    plt.xlabel('False Positive Rate', fontsize=12, fontweight='bold')
    plt.ylabel('True Positive Rate', fontsize=12, fontweight='bold')
    plt.title('ROC Curve - Landslide Hazard Detection', fontsize=16, fontweight='bold', pad=20)
    plt.legend(loc="lower right", fontsize=11)
    plt.grid(alpha=0.3)
    plt.tight_layout()
    
    path = os.path.join(output_dir, "roc_curve_landslide.png")
    plt.savefig(path, dpi=CONFIG['FIGURE_DPI'], bbox_inches='tight')
    print(f"  ✓ Saved to {path}")
    plt.close()
    
    return roc_auc

def plot_pr_curve(y_true, y_pred_prob, output_dir):
    """Generate Precision-Recall curve."""
    print(f"\n📉 Generating Precision-Recall curve...")
    
    precision, recall, _ = precision_recall_curve(y_true, y_pred_prob)
    pr_auc = auc(recall, precision)
    
    plt.figure(figsize=CONFIG['FIGURE_SIZE'])
    plt.plot(recall, precision, color=CONFIG['COLORS']['pr'], lw=2.5,
             label=f'PR Curve (AUC={pr_auc:.4f})')
    
    plt.xlabel('Recall', fontsize=12, fontweight='bold')
    plt.ylabel('Precision', fontsize=12, fontweight='bold')
    plt.title('Precision-Recall Curve - Landslide Hazard Detection', fontsize=16, fontweight='bold', pad=20)
    plt.legend(loc="best", fontsize=11)
    plt.grid(alpha=0.3)
    plt.xlim([0, 1])
    plt.ylim([0, 1.05])
    plt.tight_layout()
    
    path = os.path.join(output_dir, "precision_recall_curve_landslide.png")
    plt.savefig(path, dpi=CONFIG['FIGURE_DPI'], bbox_inches='tight')
    print(f"  ✓ Saved to {path}")
    plt.close()
    
    return pr_auc

def generate_report(y_true, y_pred, y_pred_prob, label_map, output_dir):
    """Generate classification report."""
    print(f"\n📝 Generating classification report...")
    
    labels = sorted(set(y_true))
    label_names = [label_map[i] for i in labels]
    
    report = classification_report(y_true, y_pred, target_names=label_names, 
                                   labels=labels, digits=4)
    
    # Additional metrics
    accuracy = accuracy_score(y_true, y_pred)
    precision = precision_score(y_true, y_pred, zero_division=0)
    recall = recall_score(y_true, y_pred, zero_division=0)
    f1 = f1_score(y_true, y_pred, zero_division=0)
    roc_auc = roc_auc_score(y_true, y_pred_prob)
    
    # Print to console
    print("\n" + "="*70)
    print("CLASSIFICATION REPORT")
    print("="*70)
    print(report)
    print("="*70)
    print(f"Summary Metrics:")
    print(f"  • Accuracy:  {accuracy:.4f}")
    print(f"  • Precision: {precision:.4f}")
    print(f"  • Recall:    {recall:.4f}")
    print(f"  • F1-Score:  {f1:.4f}")
    print(f"  • ROC-AUC:   {roc_auc:.4f}")
    print("="*70)
    
    # Save to file
    path = os.path.join(output_dir, "classification_report_landslide.txt")
    with open(path, "w") as f:
        f.write("SHIELD LANDSLIDE DETECTION SYSTEM\n")
        f.write("Classification Report\n")
        f.write("="*70 + "\n\n")
        f.write(report)
        f.write("\n" + "="*70 + "\n")
        f.write(f"Summary Metrics:\n")
        f.write(f"  • Accuracy:  {accuracy:.4f}\n")
        f.write(f"  • Precision: {precision:.4f}\n")
        f.write(f"  • Recall:    {recall:.4f}\n")
        f.write(f"  • F1-Score:  {f1:.4f}\n")
        f.write(f"  • ROC-AUC:   {roc_auc:.4f}\n")
    
    print(f"  ✓ Saved to {path}")

# ============================================================================
# Main Execution
# ============================================================================

def main():
    try:
        # Validate configuration
        load_config_and_validate()
        
        # Create output directory
        os.makedirs(CONFIG['OUTPUT_DIR'], exist_ok=True)
        
        # Load scaler
        print("\n🔧 Loading scaler...")
        with open(CONFIG['SCALER_PATH'], 'rb') as f:
            scaler = pickle.load(f)
        print("  ✓ Scaler loaded")
        
        # Load data
        df = load_and_prepare_data(
            CONFIG['DATASET_PATH'],
            CONFIG['SENSOR_FEATURES'],
            CONFIG['LABEL_COLUMN'],
            CONFIG['SEQUENCE_LENGTH']
        )
        
        # Create sequences
        X, y = create_sequences(
            df, scaler,
            CONFIG['SENSOR_FEATURES'],
            CONFIG['LABEL_COLUMN'],
            CONFIG['SEQUENCE_LENGTH']
        )
        
        # Split data
        print(f"\n✂️  Splitting data ({100-CONFIG['TEST_SIZE']*100:.0f}% train, {CONFIG['TEST_SIZE']*100:.0f}% test)...")
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=CONFIG['TEST_SIZE'], 
            random_state=CONFIG['RANDOM_STATE'], stratify=y
        )
        print(f"  • Train: {len(X_train)} | Test: {len(X_test)}")
        
        # Load model
        print("\n🤖 Loading LSTM model...")
        model = tf.keras.models.load_model(CONFIG['MODEL_PATH'], compile=False)
        print("  ✓ Model loaded successfully")
        
        # Predict
        print("\n🔮 Generating predictions...")
        y_pred_prob = model.predict(X_test, verbose=0).flatten()
        y_pred = (y_pred_prob > CONFIG['DECISION_THRESHOLD']).astype(int)
        print(f"  ✓ Predictions complete (threshold={CONFIG['DECISION_THRESHOLD']})")
        
        # Generate visualizations
        print("\n" + "="*70)
        print("GENERATING VISUALIZATIONS")
        print("="*70)
        
        plot_confusion_matrix(y_test, y_pred, CONFIG['LABEL_MAPPING'], CONFIG['OUTPUT_DIR'])
        roc_auc = plot_roc_curve(y_test, y_pred_prob, CONFIG['OUTPUT_DIR'])
        pr_auc = plot_pr_curve(y_test, y_pred_prob, CONFIG['OUTPUT_DIR'])
        
        # Generate report
        generate_report(y_test, y_pred, y_pred_prob, CONFIG['LABEL_MAPPING'], CONFIG['OUTPUT_DIR'])
        
        # Summary
        print("\n" + "="*70)
        print("✅ EVALUATION COMPLETE!")
        print("="*70)
        print("\nGenerated files:")
        print("  • confusion_matrix_landslide.png")
        print("  • roc_curve_landslide.png")
        print("  • precision_recall_curve_landslide.png")
        print("  • classification_report_landslide.txt")
        print("\n")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()