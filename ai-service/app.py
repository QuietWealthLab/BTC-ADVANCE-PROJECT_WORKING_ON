"""
FastAPI AI Engine for Trading Signals
- Receives market data (price, RSI, EMA)
- Predicts trading signals (BUY/SELL/HOLD)
- Returns confidence scores

Usage:
    uvicorn app:app --reload --host 0.0.0.0 --port 8000

API Endpoint:
    POST /predict
    
Request:
    {
        "price": 68000.50,
        "rsi": 35.2,
        "ema": 67500.00
    }

Response:
    {
        "signal": "BUY",
        "confidence": 0.85,
        "reasoning": "RSI oversold + EMA bullish"
    }
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import logging
import os
from datetime import datetime
from dotenv import load_dotenv
import numpy as np

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(
    title="BTC Trading AI",
    description="AI-powered trading signal generator",
    version="1.0.0"
)

# Logging configuration
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('ai_service.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


# ========================
# Data Models
# ========================

class MarketData(BaseModel):
    """Market data for prediction"""
    price: float
    rsi: float
    ema: float
    
    class Config:
        example = {
            "price": 68000.50,
            "rsi": 35.2,
            "ema": 67500.00
        }


class PredictionResponse(BaseModel):
    """Trading signal prediction"""
    signal: str  # BUY, SELL, HOLD
    confidence: float  # 0-1
    reasoning: str
    timestamp: str


# ========================
# AI Strategy
# ========================

class TradingStrategyAI:
    """
    AI-powered trading strategy
    - Simple neural network-inspired logic
    - RSI + EMA analysis
    - Adaptive confidence scoring
    """
    
    def __init__(self):
        self.price_history = []
        self.signal_history = []
        self.max_history = 100
        logger.info("Trading Strategy AI initialized")
    
    def normalize(self, value: float, min_val: float, max_val: float) -> float:
        """Normalize value to 0-1 range"""
        if max_val == min_val:
            return 0.5
        return (value - min_val) / (max_val - min_val)
    
    def calculate_rsi_strength(self, rsi: float) -> tuple:
        """
        Calculate RSI strength signal
        Returns: (signal, confidence)
        """
        if rsi < 30:
            return "BUY", min(1.0, (30 - rsi) / 30)  # Oversold
        elif rsi > 70:
            return "SELL", min(1.0, (rsi - 70) / 30)  # Overbought
        else:
            return "NEUTRAL", 0.3
    
    def calculate_ema_signal(self, price: float, ema: float) -> tuple:
        """
        Calculate EMA crossover signal
        Returns: (signal, confidence)
        """
        diff = price - ema
        diff_percent = (diff / ema) * 100
        
        if diff_percent > 1.0:  # Price above EMA
            strength = min(1.0, diff_percent / 5.0)  # Max 5% difference
            return "BUY", strength * 0.7
        elif diff_percent < -1.0:  # Price below EMA
            strength = min(1.0, abs(diff_percent) / 5.0)
            return "SELL", strength * 0.7
        else:
            return "NEUTRAL", 0.2
    
    def predict(self, price: float, rsi: float, ema: float) -> dict:
        """
        Generate trading signal based on market data
        """
        try:
            # Store history
            self.price_history.append(price)
            if len(self.price_history) > self.max_history:
                self.price_history.pop(0)
            
            # Get RSI and EMA signals
            rsi_signal, rsi_conf = self.calculate_rsi_strength(rsi)
            ema_signal, ema_conf = self.calculate_ema_signal(price, ema)
            
            # Combine signals
            signal, confidence, reasoning = self.combine_signals(
                rsi_signal, rsi_conf,
                ema_signal, ema_conf,
                price, rsi, ema
            )
            
            # Store signal
            self.signal_history.append(signal)
            if len(self.signal_history) > self.max_history:
                self.signal_history.pop(0)
            
            return {
                "signal": signal,
                "confidence": round(confidence, 2),
                "reasoning": reasoning,
                "rsi_signal": rsi_signal,
                "ema_signal": ema_signal,
                "rsi_confidence": round(rsi_conf, 2),
                "ema_confidence": round(ema_conf, 2)
            }
        
        except Exception as e:
            logger.error(f"Prediction error: {str(e)}")
            raise
    
    def combine_signals(self, rsi_signal, rsi_conf, ema_signal, ema_conf, price, rsi, ema):
        """
        Combine RSI and EMA signals with weighting
        """
        # Weights: RSI 40%, EMA 60%
        rsi_weight = 0.4
        ema_weight = 0.6
        
        # Strong BUY: Both signals agree on BUY
        if rsi_signal == "BUY" and ema_signal == "BUY":
            confidence = (rsi_conf * rsi_weight + ema_conf * ema_weight)
            reasoning = f"Strong BUY: RSI oversold ({rsi:.0f}) + Price > EMA"
            return "BUY", min(0.95, confidence + 0.15), reasoning
        
        # Strong SELL: Both signals agree on SELL
        elif rsi_signal == "SELL" and ema_signal == "SELL":
            confidence = (rsi_conf * rsi_weight + ema_conf * ema_weight)
            reasoning = f"Strong SELL: RSI overbought ({rsi:.0f}) + Price < EMA"
            return "SELL", min(0.95, confidence + 0.15), reasoning
        
        # BUY: RSI oversold (stronger signal)
        elif rsi_signal == "BUY":
            confidence = rsi_conf * rsi_weight + ema_conf * ema_weight * 0.5
            reasoning = f"BUY: RSI oversold ({rsi:.0f})"
            return "BUY", confidence, reasoning
        
        # SELL: RSI overbought (stronger signal)
        elif rsi_signal == "SELL":
            confidence = rsi_conf * rsi_weight + ema_conf * ema_weight * 0.5
            reasoning = f"SELL: RSI overbought ({rsi:.0f})"
            return "SELL", confidence, reasoning
        
        # EMA signals
        elif ema_signal == "BUY":
            reasoning = f"BUY: EMA bullish (price > EMA21)"
            return "BUY", ema_conf, reasoning
        
        elif ema_signal == "SELL":
            reasoning = f"SELL: EMA bearish (price < EMA21)"
            return "SELL", ema_conf, reasoning
        
        # Default HOLD
        else:
            reasoning = "HOLD: No clear signal - waiting for confirmation"
            return "HOLD", 0.5, reasoning


# Initialize strategy
strategy = TradingStrategyAI()


# ========================
# API Routes
# ========================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "name": "BTC Trading AI Engine",
        "status": "running",
        "version": "1.0.0"
    }


@app.get("/health")
async def health():
    """Health check"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "signal_count": len(strategy.signal_history)
    }


@app.get("/config")
async def get_config():
    """Get strategy configuration"""
    return {
        "strategy": "RSI + EMA21 Crossover",
        "indicators": {
            "rsi_period": 14,
            "ema_period": 21,
            "overbought_threshold": 70,
            "oversold_threshold": 30
        },
        "rules": {
            "buy": "RSI < 30 OR Price > EMA21",
            "sell": "RSI > 70 OR Price < EMA21",
            "hold": "No clear signal"
        },
        "weights": {
            "rsi": 0.4,
            "ema": 0.6
        }
    }


@app.post("/predict", response_model=PredictionResponse)
async def predict(market_data: MarketData):
    """
    Generate trading signal based on market data
    
    Args:
        market_data: Price, RSI, EMA values
    
    Returns:
        Trading signal with confidence
    """
    try:
        # Validate input
        if not 0 <= market_data.rsi <= 100:
            raise HTTPException(
                status_code=400,
                detail="RSI must be between 0 and 100"
            )
        
        if market_data.price <= 0 or market_data.ema <= 0:
            raise HTTPException(
                status_code=400,
                detail="Price and EMA must be positive"
            )
        
        # Generate prediction
        prediction = strategy.predict(
            market_data.price,
            market_data.rsi,
            market_data.ema
        )
        
        logger.info(
            f"Prediction: {prediction['signal']} "
            f"(confidence: {prediction['confidence']}) "
            f"| Price: ${market_data.price:.2f}, "
            f"RSI: {market_data.rsi:.1f}, "
            f"EMA: ${market_data.ema:.2f}"
        )
        
        return PredictionResponse(
            signal=prediction['signal'],
            confidence=prediction['confidence'],
            reasoning=prediction['reasoning'],
            timestamp=datetime.now().isoformat()
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(e)}"
        )


@app.get("/stats")
async def get_stats():
    """Get strategy statistics"""
    signals = strategy.signal_history
    buy_count = signals.count("BUY")
    sell_count = signals.count("SELL")
    hold_count = signals.count("HOLD")
    
    return {
        "total_signals": len(signals),
        "buy_signals": buy_count,
        "sell_signals": sell_count,
        "hold_signals": hold_count,
        "buy_ratio": round(buy_count / len(signals), 2) if signals else 0,
        "sell_ratio": round(sell_count / len(signals), 2) if signals else 0
    }


@app.get("/history")
async def get_history(limit: int = 20):
    """Get signal history"""
    return {
        "signals": strategy.signal_history[-limit:],
        "count": len(strategy.signal_history)
    }


# ========================
# Error Handlers
# ========================

@app.exception_handler(ValueError)
async def value_error_handler(request, exc):
    """Handle ValueError"""
    logger.error(f"Value error: {str(exc)}")
    return {
        "error": "Invalid input",
        "detail": str(exc)
    }


if __name__ == "__main__":
    import uvicorn
    logger.info("Starting FastAPI server on 0.0.0.0:8000")
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)