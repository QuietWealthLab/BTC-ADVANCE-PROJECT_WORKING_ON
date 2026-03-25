/**
 * Market Data Routes
 * - GET /api/market - Combined market data and signals
 * - GET /api/price - Current price
 * - GET /api/candles - Candlestick data
 */

const express = require('express');
const router = express.Router();
const bybitService = require('../services/bybitService');
const aiService = require('../services/aiService');
const logger = require('../services/logger');

/**
 * GET /api/market
 * Get comprehensive market data including AI signals
 */
router.get('/market', async (req, res) => {
  try {
    // Fetch current price
    const priceData = await bybitService.getPrice('BTCUSDT');

    // Fetch recent candles for AI analysis
    const candles = await bybitService.getCandles('BTCUSDT', '1', 50);
    const closes = candles.map(c => c.close);

    // Get AI signal
    const aiSignal = await aiService.getAISignal(closes);

    // Structure response
    const marketData = {
      price: priceData.price,
      change24h: priceData.change24h,
      high24h: priceData.high24h,
      low24h: priceData.low24h,
      volume24h: priceData.volume24h,
      signal: aiSignal.signal,
      confidence: aiSignal.probability_up,
      timestamp: Date.now(),
      candles: candles.slice(-20) // Last 20 candles for chart
    };

    res.json(marketData);

  } catch (error) {
    logger.error('Market endpoint error:', error.message);

    // Fallback response
    res.json({
      price: 68000,
      change24h: 0.025,
      signal: 'HOLD',
      confidence: 0.5,
      timestamp: Date.now(),
      candles: [],
      error: 'Market data temporarily unavailable'
    });
  }
});

/**
 * GET /api/price
 * Get current BTC price
 */
router.get('/price', async (req, res) => {
  try {
    const priceData = await bybitService.getPrice('BTCUSDT');
    res.json(priceData);
  } catch (error) {
    logger.error('Price endpoint error:', error.message);
    res.status(500).json({ error: 'Failed to fetch price' });
  }
});

/**
 * GET /api/candles
 * Get candlestick data
 * Query params: symbol, interval, limit
 */
router.get('/candles', async (req, res) => {
  try {
    const { symbol = 'BTCUSDT', interval = '1', limit = 100 } = req.query;
    const candles = await bybitService.getCandles(symbol, interval, parseInt(limit));
    res.json(candles);
  } catch (error) {
    logger.error('Candles endpoint error:', error.message);
    res.status(500).json({ error: 'Failed to fetch candles' });
  }
});

module.exports = router;