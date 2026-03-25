File: packages\backend\src\services\aiService.ts
// @ts-nocheck
import axios, { AxiosInstance } from 'axios';
import { logger } from '../utils/logger';

interface PredictionRequest {
  ema9: number;
  ema21: number;
  ema50: number;
  ema200: number;
  rsi: number;
  macd_line: number;
  macd_signal: number;
  macd_histogram: number;
  atr: number;
  volume_change: number;
  momentum: number;
  close: number;
}

interface PredictionResponse {
  direction: string;
  confidence: number;
  probability: {
    sell: number;
    hold: number;
    buy: number;
  };
  modelVersion: string;
}

export class AIService {
  private api: AxiosInstance;

  constructor() {
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    this.api = axios.create({
      baseURL: aiServiceUrl,
      timeout: 5000,
    });
  }

  async predict(indicators: PredictionRequest): Promise<PredictionResponse> {
    try {
      const response = await this.api.post<PredictionResponse>('/predict', indicators);
      return response.data;
    } catch (error: any) {
      logger.error('AI prediction error:', error?.message ?? error);
      // Fallback to rule-based prediction
      return this.fallbackPrediction(indicators);
    }
  }

  async batchPredict(predictions: PredictionRequest[]): Promise<PredictionResponse[]> {
    try {
      const response = await this.api.post('/predict/batch', { predictions });
      // Support APIs that return array directly or wrapped in { predictions: [...] }
      if (Array.isArray(response.data)) return response.data;
      if (response.data && Array.isArray(response.data.predictions)) return response.data.predictions;
      return predictions.map(p => this.fallbackPrediction(p));
    } catch (error: any) {
      logger.error('Batch prediction error:', error?.message ?? error);
      return predictions.map(p => this.fallbackPrediction(p));
    }
  }

  async getModelInfo() {
    try {
      const response = await this.api.get('/model/info');
      return response.data;
    } catch (error: any) {
      logger.error('Failed to get model info:', error?.message ?? error);
      return null;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.api.get('/health');
      return true;
    } catch (error: any) {
      logger.error('AI service health check failed:', error?.message ?? error);
      return false;
    }
  }

  private fallbackPrediction(indicators: PredictionRequest): PredictionResponse {
    let buySignals = 0;
    let sellSignals = 0;
    let totalSignals = 0;

    // EMA signals
    if (indicators.ema9 > indicators.ema21 && indicators.ema21 > indicators.ema50) {
      buySignals++;
      totalSignals++;
    } else if (indicators.ema9 < indicators.ema21 && indicators.ema21 < indicators.ema50) {
      sellSignals++;
      totalSignals++;
    }

    // RSI signals
    if (indicators.rsi < 30) {
      buySignals++;
      totalSignals++;
    } else if (indicators.rsi > 70) {
      sellSignals++;
      totalSignals++;
    }

    // MACD signals
    if (indicators.macd_line > indicators.macd_signal) {
      buySignals++;
      totalSignals++;
    } else if (indicators.macd_line < indicators.macd_signal) {
      sellSignals++;
      totalSignals++;
    }

    let direction = 'HOLD';
    let confidence = 0.5;

    if (buySignals > sellSignals && totalSignals > 0) {
      direction = 'BUY';
      confidence = buySignals / totalSignals;
    } else if (sellSignals > buySignals && totalSignals > 0) {
      direction = 'SELL';
      confidence = sellSignals / totalSignals;
    }

    return {
      direction,
      confidence: Math.min(confidence, 1.0),
      probability: {
        sell: sellSignals / Math.max(totalSignals, 1),
        hold: 0.33,
        buy: buySignals / Math.max(totalSignals, 1),
      },
      modelVersion: 'fallback-rule-based',
    };
  }
}

export const aiService = new AIService();
