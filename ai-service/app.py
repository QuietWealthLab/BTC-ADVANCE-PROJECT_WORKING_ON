from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import numpy as np

app = FastAPI()

# Load the trained model
model = joblib.load('model.pkl')

class PredictionRequest(BaseModel):
    ema9: float
    ema21: float
    ema50: float
    ema200: float
    rsi: float
    macd_line: float
    macd_signal: float
    macd_histogram: float
    atr: float
    volume_change: float
    momentum: float
    close: float

@app.post("/predict")
async def predict(request: PredictionRequest):
    features = np.array([[request.ema9, request.ema21, request.ema50, request.ema200,
                          request.rsi, request.macd_line, request.macd_signal, request.macd_histogram,
                          request.atr, request.volume_change, request.momentum, request.close]])
    
    prediction = model.predict(features)[0]
    probability = model.predict_proba(features)[0]
    
    direction = "BUY" if prediction == 1 else "SELL"
    confidence = max(probability)
    
    return {"direction": direction, "confidence": confidence}