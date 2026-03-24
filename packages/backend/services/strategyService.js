/**
 * Strategy Service
 * - Technical indicator calculations
 * - Trade signal generation
 * - Integration with Python AI service
 */

const axios = require('axios');
const logger = require('./logger');
const { EMA, RSI } = require('technicalindicators');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

class Strategy {
  constructor() {
    this.name = 'EMA Cross + RSI';
    this.version = '1.0.0';
    this.lastSignal = null;
  }

  /**
   * Calculate EMA (Exponential Moving Average)
   * @param {Array} prices - Array of prices
   * @param {number} period - EMA period (e.g., 9, 21)
   * @returns {number} - EMA value
   */
  calculateEMA(prices, period) {
    try {
      const emaValues = EMA.calculate({
        values: prices,
        period
      });
      return emaValues[emaValues.length - 1];
    } catch (error) {
      logger.error('EMA calculation error:', error.message);
      return null;
    }
  }

  /**
   * Calculate RSI (Relative Strength Index)
   * @param {Array} prices - Array of closing prices
   * @param {number} period - RSI period (default 14)
   * @returns {number} - RSI value (0-100)
   */
  calculateRSI(prices, period = 14) {
    try {
      const rsiValues = RSI.calculate({
        values: prices,
        period
      });
      return rsiValues[rsiValues.length - 1];
    } catch (error) {
      logger.error('RSI calculation error:', error.message);
      return null;
    }
  }

  /**
   * Generate trading signal locally (fallback method)
   * @param {number} price - Current price
   * @param {number} rsi - RSI value
   * @param {number} ema9 - 9-period EMA
   * @param {number} ema21 - 21-period EMA
   * @returns {Object} - Signal object
   */
  generateLocalSignal(price, rsi, ema9, ema21) {
    const signal = {
      signal: 'HOLD',
      confidence: 0,
      reason: []
    };

    if (!price || rsi === null || !ema9 || !ema21) {
      return signal;
    }

    // BUY signal: EMA crossover + RSI < 30 (oversold)
    if (ema9 > ema21 && rsi < 30) {
      signal.signal = 'BUY';
      signal.confidence = 0.85;
      signal.reason.push(`EMA${Math.round(ema9)} > EMA${Math.round(ema21)}`);
      signal.reason.push(`RSI ${Math.round(rsi)} < 30 (oversold)`);
    }
    // SELL signal: EMA bearish + RSI > 70 (overbought)
    else if (ema9 < ema21 && rsi > 70) {
      signal.signal = 'SELL';
      signal.confidence = 0.85;
      signal.reason.push(`EMA${Math.round(ema9)} < EMA${Math.round(ema21)}`);
      signal.reason.push(`RSI ${Math.round(rsi)} > 70 (overbought)`);
    }
    // BUY on EMA crossover alone
    else if (ema9 > ema21 && rsi > 30 && rsi < 70) {
      signal.signal = 'BUY';
      signal.confidence = 0.6;
      signal.reason.push(`EMA crossover bullish`);
    }
    // SELL on EMA crossover alone
    else if (ema9 < ema21 && rsi < 70 && rsi > 30) {
      signal.signal = 'SELL';
      signal.confidence = 0.6;
      signal.reason.push(`EMA crossover bearish`);
    }
    // HOLD: Add money indicators
    else {
      signal.signal = 'HOLD';
      signal.confidence = 0.5;
      signal.reason.push(`No clear signal - waiting for confirmation`);
    }

    return signal;
  }

  /**
   * Generate signal via AI service
   * @param {number} price - Current price
   * @param {number} rsi - RSI value
   * @param {number} ema - EMA value
   * @returns {Promise} - Signal from AI
   */
  async generateAISignal(price, rsi, ema) {
    try {
      const response = await axios.post(
        `${AI_SERVICE_URL}/predict`,
        {
          price,
          rsi,
          ema
        },
        { timeout: 5000 }
      );

      const signal = response.data;
      logger.info(`🤖 AI Signal: ${signal.signal} (confidence: ${signal.confidence})`);
      return signal;
    } catch (error) {
      logger.error('AI service error:', error.message);
      logger.info('Falling back to local strategy');
      return null;
    }
  }

  /**
   * Analyze market and generate trading signal
   * @param {Array} candles - Array of candlestick objects
   * @param {boolean} useAI - Use AI service if available
   * @returns {Promise} - Trading signal
   */
  async analyze(candles, useAI = true) {
    try {
      if (!candles || candles.length < 50) {
        throw new Error('Insufficient data for analysis');
      }

      // Extract closing prices
      const closes = candles.map(c => c.close);
      const latestPrice = closes[closes.length - 1];

      // Calculate indicators
      const ema9 = this.calculateEMA(closes, 9);
      const ema21 = this.calculateEMA(closes, 21);
      const rsi14 = this.calculateRSI(closes, 14);

      logger.info(
        `📊 Indicators - Price: $${latestPrice.toFixed(2)}, ` +
        `EMA9: ${ema9.toFixed(2)}, EMA21: ${ema21.toFixed(2)}, ` +
        `RSI14: ${rsi14.toFixed(2)}`
      );

      // Try AI service first
      let signal = null;
      if (useAI) {
        signal = await this.generateAISignal(latestPrice, rsi14, ema9);
      }

      // Fall back to local strategy
      if (!signal) {
        signal = this.generateLocalSignal(latestPrice, rsi14, ema9, ema21);
      }

      // Add metadata
      signal.price = latestPrice;
      signal.ema9 = ema9;
      signal.ema21 = ema21;
      signal.rsi = rsi14;
      signal.timestamp = Date.now();

      this.lastSignal = signal;
      logger.info(`🎯 Signal Generated: ${signal.signal} (${signal.confidence.toFixed(2)})`);

      return signal;
    } catch (error) {
      logger.error('Strategy analysis error:', error.message);
      throw error;
    }
  }

  /**
   * Get the last generated signal
   * @returns {Object} - Last signal
   */
  getLastSignal() {
    return this.lastSignal;
  }

  /**
   * Get strategy configuration
   * @returns {Object} - Strategy info
   */
  getConfig() {
    return {
      name: this.name,
      version: this.version,
      indicators: {
        ema: [9, 21],
        rsi: 14
      },
      rules: {
        buy: 'EMA9 > EMA21 AND RSI < 30',
        sell: 'EMA9 < EMA21 AND RSI > 70',
        hold: 'No clear signal'
      }
    };
  }
}

module.exports = Strategy;
