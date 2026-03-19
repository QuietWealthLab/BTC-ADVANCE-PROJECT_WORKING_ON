import os

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib


def compute_rsi(series: pd.Series, period: int = 14) -> pd.Series:
    delta = series.diff()
    gain = delta.clip(lower=0).ewm(alpha=1/period, adjust=False).mean()
    loss = (-delta).clip(lower=0).ewm(alpha=1/period, adjust=False).mean()
    rs = gain / loss
    return 100 - (100 / (1 + rs))


def compute_macd(series: pd.Series, fast=12, slow=26, signal=9):
    exp1 = series.ewm(span=fast, adjust=False).mean()
    exp2 = series.ewm(span=slow, adjust=False).mean()
    macd_line = exp1 - exp2
    macd_signal = macd_line.ewm(span=signal, adjust=False).mean()
    macd_hist = macd_line - macd_signal
    return macd_line, macd_signal, macd_hist


def compute_atr(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series:
    tr1 = high - low
    tr2 = (high - close.shift()).abs()
    tr3 = (low - close.shift()).abs()
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    return tr.rolling(period).mean()

def load_data():
    # Try to load real historical BTCUSDT data from CSV. If not found, fall back to synthetic sample data.
    csv_path = 'data/btc_usdt_ohlcv.csv'
    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path)
        # Ensure expected columns exist
        expected = {'timestamp', 'open', 'high', 'low', 'close', 'volume'}
        if expected.issubset(set(df.columns)):
            # Compute a few technical features for the model
            df['ema9'] = df['close'].ewm(span=9).mean()
            df['ema21'] = df['close'].ewm(span=21).mean()
            df['ema50'] = df['close'].ewm(span=50).mean()
            df['ema200'] = df['close'].ewm(span=200).mean()
            df['rsi'] = compute_rsi(df['close'], 14)
            df['macd_line'], df['macd_signal'], df['macd_histogram'] = compute_macd(df['close'])
            df['atr'] = compute_atr(df['high'], df['low'], df['close'], 14)
            df['volume_change'] = df['volume'].diff().fillna(0)
            df['momentum'] = df['close'].diff().fillna(0)

            # Target is direction of next close
            df['target'] = (df['close'].shift(-1) > df['close']).astype(int)

            df = df.dropna().reset_index(drop=True)
            return df

    # Fallback synthetic data for demo purposes
    np.random.seed(42)
    n = 10000
    data = {
        'ema9': np.random.randn(n),
        'ema21': np.random.randn(n),
        'ema50': np.random.randn(n),
        'ema200': np.random.randn(n),
        'rsi': np.random.uniform(0, 100, n),
        'macd_line': np.random.randn(n),
        'macd_signal': np.random.randn(n),
        'macd_histogram': np.random.randn(n),
        'atr': np.random.uniform(0, 1, n),
        'volume_change': np.random.randn(n),
        'momentum': np.random.randn(n),
        'close': np.random.uniform(30000, 70000, n),
        'target': np.random.choice([0, 1], n)  # 0: SELL, 1: BUY
    }
    return pd.DataFrame(data)

def train_model():
    df = load_data()
    X = df.drop('target', axis=1)
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)
    
    predictions = model.predict(X_test)
    accuracy = accuracy_score(y_test, predictions)
    print(f"Model accuracy: {accuracy}")
    
    joblib.dump(model, 'model.pkl')
    print("Model saved to model.pkl")

if __name__ == "__main__":
    train_model()