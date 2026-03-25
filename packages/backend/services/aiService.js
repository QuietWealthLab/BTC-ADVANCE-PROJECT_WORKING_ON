/**
 * AI Service Integration
 * Connects to external FastAPI prediction service
 */

const axios = require('axios');
const logger = require('../services/logger');
const { withRetry } = require('../utils/retry');

class AIService {
  constructor() {
    this.baseUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    this.timeout = 5000; // 5 second timeout
  }

  /**
   * Get AI trading signal from prediction service
   * @param {number[]} closes - Array of closing prices
   * @returns {Promise<Object>} - Signal object {probability_up, signal}
   */
  async getAISignal(closes) {
    try {
      if (!closes || closes.length === 0) {
        logger.warn('No price data provided to AI service');
        return { probability_up: 0.5, signal: 'HOLD' };
      }

      const response = await withRetry(async () => {
        return await axios.post(`${this.baseUrl}/predict`, {
          prices: closes
        }, {
          timeout: this.timeout,
          headers: {
            'Content-Type': 'application/json'
          }
        });
      }, 2); // 2 retries

      const { probability_up, signal } = response.data;

      logger.info(`🤖 AI Signal: ${signal} (confidence: ${(probability_up * 100).toFixed(1)}%)`);

      return {
        probability_up: parseFloat(probability_up),
        signal: signal.toUpperCase()
      };

    } catch (error) {
      logger.error('AI service error, falling back to HOLD:', error.message);
      return { probability_up: 0.5, signal: 'HOLD' };
    }
  }

  /**
   * Check if AI service is available
   * @returns {Promise<boolean>} - Service availability
   */
  async isAvailable() {
    try {
      await axios.get(`${this.baseUrl}/health`, { timeout: 2000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}

module.exports = new AIService();