from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import joblib
import os
from typing import Optional
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="BTC Trading AI Service",
    description="AI-powered prediction service for Bitcoin trading",
    version="2.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained model
MODEL_PATH = os.getenv('MODEL_PATH', 'model.pkl')
try:
    model = joblib.load(MODEL_PATH)
    logger.info(f"Model loaded from {MODEL_PATH}")
except FileNotFoundError:
    logger.warning(f"Model not found at {MODEL_PATH}, using dummy model for development")
    model = None

# Request/Response models
class PredictionRequest(BaseModel):
    """Technical indicators for prediction"""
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

class PredictionResponse(BaseModel):
    """Prediction response from AI model"""
    direction: str  # BUY, SELL, HOLD
    confidence: float  # 0.0 to 1.0
    probability: dict  # Probability for each class
    model_version: str

class HealthResponse(BaseModel):
    """Health check response"""
    status: str
    model_loaded: bool
    version: str

# Health check endpoint
@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Check service health status"""
    return HealthResponse(
        status="healthy",
        model_loaded=model is not None,
        version="2.0.0"
    )

# Prediction endpoint
@app.post("/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    """
    Make a prediction based on technical indicators.
    
    Returns:
        - direction: BUY, SELL, or HOLD
        - confidence: Confidence score (0.0-1.0)
        - probability: Probability distribution
    """
    try:
        if model is None:
            # Fallback to rule-based prediction if model not available
            return rule_based_prediction(request)
        
        # Prepare features
        features = np.array([[
            request.ema9,
            request.ema21,
            request.ema50,
            request.ema200,
            request.rsi,
            request.macd_line,
            request.macd_signal,
            request.macd_histogram,
            request.atr,
            request.volume_change,
            request.momentum,
            request.close
        ]])
        
        # Make prediction
        prediction = model.predict(features)[0]
        probability = model.predict_proba(features)[0]
        
        # Map prediction to direction
        direction_map = {0: "SELL", 1: "HOLD", 2: "BUY"}
        direction = direction_map.get(prediction, "HOLD")
        confidence = float(max(probability))
        
        return PredictionResponse(
            direction=direction,
            confidence=confidence,
            probability={
                "sell": float(probability[0]),
                "hold": float(probability[1]),
                "buy": float(probability[2])
            },
            model_version="scikit-learn-trained"
        )
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

def rule_based_prediction(request: PredictionRequest) -> PredictionResponse:
    """
    Fallback rule-based prediction when ML model is unavailable.
    Uses technical indicator rules.
    """
    buy_signals = 0
    sell_signals = 0
    total_signals = 0
    
    # EMA signals
    if request.ema9 > request.ema21 > request.ema50:
        buy_signals += 1
        total_signals += 1
    elif request.ema9 < request.ema21 < request.ema50:
        sell_signals += 1
        total_signals += 1
    
    # RSI signals
    if request.rsi < 30:
        buy_signals += 1
        total_signals += 1
    elif request.rsi > 70:
        sell_signals += 1
        total_signals += 1
    
    # MACD signals
    if request.macd_line > request.macd_signal:
        buy_signals += 1
        total_signals += 1
    elif request.macd_line < request.macd_signal:
        sell_signals += 1
        total_signals += 1
    
    # Determine direction
    if buy_signals > sell_signals:
        direction = "BUY"
        confidence = buy_signals / max(total_signals, 1)
    elif sell_signals > buy_signals:
        direction = "SELL"
        confidence = sell_signals / max(total_signals, 1)
    else:
        direction = "HOLD"
        confidence = 0.5
    
    return PredictionResponse(
        direction=direction,
        confidence=min(confidence, 1.0),
        probability={
            "sell": float(sell_signals) / max(total_signals, 1),
            "hold": 0.33,
            "buy": float(buy_signals) / max(total_signals, 1)
        },
        model_version="rule-based"
    )

# Batch prediction endpoint
class BatchPredictionRequest(BaseModel):
    """Batch prediction request"""
    predictions: list[PredictionRequest]

@app.post("/predict/batch")
async def batch_predict(request: BatchPredictionRequest):
    """Make batch predictions"""
    try:
        results = []
        for pred_req in request.predictions:
            result = await predict(pred_req)
            results.append(result)
        return {"predictions": results, "count": len(results)}
    except Exception as e:
        logger.error(f"Batch prediction error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Model info endpoint
@app.get("/model/info")
async def model_info():
    """Get model information"""
    return {
        "version": "2.0.0",
        "type": "Random Forest Classifier" if model else "Rule-based",
        "loaded": model is not None,
        "features": [
            "ema9", "ema21", "ema50", "ema200",
            "rsi", "macd_line", "macd_signal", "macd_histogram",
            "atr", "volume_change", "momentum", "close"
        ],
        "output_classes": ["SELL", "HOLD", "BUY"]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)