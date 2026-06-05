import pandas as pd
import numpy as np
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split

class DataLoader:
    def __init__(self, filepath, sequence_length=30):
        self.filepath = filepath
        self.sequence_length = sequence_length
        self.scaler = MinMaxScaler()
        self.feature_columns = ['vibration', 'tilt', 'soil_moisture']
        self.target_column = 'landslide'

    def load_data(self):
        """
        Loads data from CSV. 
        In the future, this can be adapted to load from a database or API.
        """
        df = pd.read_csv(self.filepath)
        return df

    def preprocess(self, df):
        """
        Normalizes features and creates sequences.
        """
        # Normalize features
        df[self.feature_columns] = self.scaler.fit_transform(df[self.feature_columns])
        
        # We need to handle the target. 
        # If we are predicting IF a landslide will happen in the next step, 
        # we might want to shift the target or use the current status if it's a state detection.
        # Assuming we want to detect CURRENT hazardous state based on past sequence.
        
        data = df[self.feature_columns].values
        target = df[self.target_column].values

        X, y = [], []
        for i in range(len(data) - self.sequence_length):
            X.append(data[i : i + self.sequence_length])
            y.append(target[i + self.sequence_length]) # Predict label at the END of the sequence
            
        return np.array(X), np.array(y)

    def get_train_test_split(self, test_size=0.2):
        df = self.load_data()
        X, y = self.preprocess(df)
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=test_size, shuffle=False)
        return X_train, X_test, y_train, y_test
