const axios = require('axios');

class AIClient {
  constructor() {
    this.aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
  }

  async getPrediction(indicators) {
    try {
      const features = {
        ema9: indicators.ema9,
        ema21: indicators.ema21,
        ema50: indicators.ema50,
        ema200: indicators.ema200,
        rsi: indicators.rsi,
        macd_line: indicators.macd.MACD,
        macd_signal: indicators.macd.signal,
        macd_histogram: indicators.macd.histogram,
        atr: indicators.atr,
        volume_change: indicators.volumeChange,
        momentum: indicators.momentum,
        close: indicators.close,
      };

      const response = await axios.post(`${this.aiServiceUrl}/predict`, features);

      return {
        direction: response.data.direction,
        confidence: response.data.confidence,
      };
    } catch (error) {
      global.logger.error('Error getting AI prediction:', error);
      return { direction: null, confidence: 0 };
    }
  }
}

module.exports = { aiClient: new AIClient() };