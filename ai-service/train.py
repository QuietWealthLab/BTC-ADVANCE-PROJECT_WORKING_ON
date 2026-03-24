import pandas as pd
import numpy as np
from model import MLModel
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ModelTrainer:
    """Train the machine learning model on historical data"""
    
    def __init__(self):
        self.ml_model = MLModel()
    
    def prepare_data(self, csv_path: str) -> tuple:
        """
        Prepare training data from CSV file.
        
        Expected columns: timestamp, open, high, low, close, volume
        """
        try:
            logger.info(f"Loading data from {csv_path}")
            df = pd.read_csv(csv_path)
            
            # Calculate technical indicators
            df = self._calculate_indicators(df)
            
            # Create training data
            X = df[self.ml_model.feature_names].values
            
            # Create labels (simple strategy: if close went up, label as BUY)
            df['future_close'] = df['close'].shift(-1)
            df['label'] = np.where(df['future_close'] > df['close'], 2, 0)  # 2=BUY, 0=SELL
            df.loc[df['future_close'].between(df['close'] * 0.99, df['close'] * 1.01), 'label'] = 1  # 1=HOLD
            
            y = df['label'].dropna().astype(int).values
            X = X[:-1][:len(y)]  # Align X with y
            
            logger.info(f"Prepared {len(X)} training samples")
            return X, y
        except Exception as e:
            logger.error(f"Data preparation error: {str(e)}")
            raise
    
    def _calculate_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        """Calculate technical indicators"""
        # EMA calculations
        df['ema9'] = df['close'].ewm(span=9, adjust=False).mean()
        df['ema21'] = df['close'].ewm(span=21, adjust=False).mean()
        df['ema50'] = df['close'].ewm(span=50, adjust=False).mean()
        df['ema200'] = df['close'].ewm(span=200, adjust=False).mean()
        
        # RSI
        df['rsi'] = self._calculate_rsi(df['close'], 14)
        
        # MACD
        df['macd_line'], df['macd_signal'], df['macd_histogram'] = self._calculate_macd(df['close'])
        
        # ATR
        df['atr'] = self._calculate_atr(df, 14)
        
        # Volume change
        df['volume_change'] = df['volume'].pct_change()
        
        # Momentum
        df['momentum'] = df['close'].diff(12)
        
        # Fill NaN values
        df = df.fillna(method='bfill').fillna(method='ffill')
        
        return df
    
    @staticmethod
    def _calculate_rsi(prices: pd.Series, period: int = 14) -> pd.Series:
        """Calculate RSI"""
        delta = prices.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        rs = gain / loss
        rsi = 100 - (100 / (1 + rs))
        return rsi
    
    @staticmethod
    def _calculate_macd(prices: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9):
        """Calculate MACD"""
        ema_fast = prices.ewm(span=fast, adjust=False).mean()
        ema_slow = prices.ewm(span=slow, adjust=False).mean()
        macd_line = ema_fast - ema_slow
        macd_signal = macd_line.ewm(span=signal, adjust=False).mean()
        macd_histogram = macd_line - macd_signal
        return macd_line, macd_signal, macd_histogram
    
    @staticmethod
    def _calculate_atr(df: pd.DataFrame, period: int = 14) -> pd.Series:
        """Calculate ATR"""
        df['h_l'] = df['high'] - df['low']
        df['h_c'] = abs(df['high'] - df['close'].shift(1))
        df['l_c'] = abs(df['low'] - df['close'].shift(1))
        df['tr'] = df[['h_l', 'h_c', 'l_c']].max(axis=1)
        atr = df['tr'].rolling(period).mean()
        return atr
    
    def train_and_save(self, csv_path: str, output_path: str = 'model.pkl') -> None:
        """Train and save the model"""
        try:
            X, y = self.prepare_data(csv_path)
            self.ml_model.train(X, y)
            self.ml_model.save(output_path)
            logger.info(f"Model saved to {output_path}")
        except Exception as e:
            logger.error(f"Training failed: {str(e)}")
            raise

if __name__ == "__main__":
    trainer = ModelTrainer()
    # trainer.train_and_save('../packages/backend/data/btc_usdt_ohlcv.csv')
    logger.info("Model training script ready. Call train_and_save() with CSV path.")