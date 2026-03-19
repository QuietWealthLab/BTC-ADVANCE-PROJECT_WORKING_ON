import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import pandas as pd
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class MLModel:
    """Machine Learning Model for Bitcoin Trading"""
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.feature_names = [
            'ema9', 'ema21', 'ema50', 'ema200',
            'rsi', 'macd_line', 'macd_signal', 'macd_histogram',
            'atr', 'volume_change', 'momentum', 'close'
        ]
    
    def train(self, X_train: np.ndarray, y_train: np.ndarray) -> None:
        """
        Train the model on provided data.
        
        Args:
            X_train: Training features
            y_train: Training labels (0=SELL, 1=HOLD, 2=BUY)
        """
        try:
            logger.info(f"Training model with {len(X_train)} samples")
            
            # Scale features
            X_scaled = self.scaler.fit_transform(X_train)
            
            # Train Random Forest
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=15,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=-1
            )
            self.model.fit(X_scaled, y_train)
            
            logger.info("Model training completed successfully")
        except Exception as e:
            logger.error(f"Training error: {str(e)}")
            raise
    
    def predict(self, X: np.ndarray) -> tuple:
        """
        Make predictions on new data.
        
        Args:
            X: Input features
            
        Returns:
            predictions, probabilities
        """
        if self.model is None:
            raise ValueError("Model not trained yet")
        
        X_scaled = self.scaler.transform(X)
        predictions = self.model.predict(X_scaled)
        probabilities = self.model.predict_proba(X_scaled)
        
        return predictions, probabilities
    
    def save(self, filepath: str) -> None:
        """Save trained model to disk"""
        if self.model is None:
            logger.warning("No trained model to save")
            return
        
        try:
            joblib.dump({
                'model': self.model,
                'scaler': self.scaler,
                'feature_names': self.feature_names
            }, filepath)
            logger.info(f"Model saved to {filepath}")
        except Exception as e:
            logger.error(f"Save error: {str(e)}")
            raise
    
    def load(self, filepath: str) -> None:
        """Load trained model from disk"""
        try:
            data = joblib.load(filepath)
            self.model = data['model']
            self.scaler = data['scaler']
            self.feature_names = data['feature_names']
            logger.info(f"Model loaded from {filepath}")
        except Exception as e:
            logger.error(f"Load error: {str(e)}")
            raise
    
    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray) -> dict:
        """Evaluate model performance"""
        if self.model is None:
            raise ValueError("Model not trained yet")
        
        predictions, _ = self.predict(X_test)
        accuracy = np.mean(predictions == y_test)
        
        return {
            'accuracy': accuracy,
            'samples': len(X_test)
        }
    
    @property
    def feature_importances(self) -> dict:
        """Get feature importances"""
        if self.model is None:
            return {}
        
        return dict(zip(self.feature_names, self.model.feature_importances_))

# Example usage
if __name__ == "__main__":
    # Create dummy training data
    X_train = np.random.randn(1000, 12)
    y_train = np.random.randint(0, 3, 1000)
    
    # Train model
    ml_model = MLModel()
    ml_model.train(X_train, y_train)
    
    # Make prediction
    X_test = np.random.randn(1, 12)
    predictions, probabilities = ml_model.predict(X_test)
    print(f"Prediction: {predictions[0]}, Probabilities: {probabilities[0]}")
    
    # Save model
    ml_model.save('model.pkl')