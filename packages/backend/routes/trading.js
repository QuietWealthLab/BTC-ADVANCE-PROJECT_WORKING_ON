/**
 * Trading Routes
 * - GET /api/balance
 * - GET /api/price
 * - POST /api/order
 * - GET /api/positions
 * - GET /api/status
 */

const express = require('express');
const router = express.Router();
const bybitService = require('../services/bybitService');
const logger = require('../services/logger');

/**
 * GET /api/balance
 * Fetch wallet balance from Bybit
 */
router.get('/balance', async (req, res) => {
  try {
    const balance = await bybitService.getBalance();
    res.json({
      success: true,
      data: balance
    });
  } catch (error) {
    logger.error('Balance endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/price
 * Fetch latest BTCUSDT price
 */
router.get('/price', async (req, res) => {
  try {
    const price = await bybitService.getPrice('BTCUSDT');
    res.json({
      success: true,
      data: price
    });
  } catch (error) {
    logger.error('Price endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/candles
 * Fetch candlestick data for chart
 * Query params: symbol, interval, limit
 */
router.get('/candles', async (req, res) => {
  try {
    const { symbol = 'BTCUSDT', interval = '1', limit = 100 } = req.query;
    const candles = await bybitService.getCandles(symbol, interval, parseInt(limit));
    res.json({
      success: true,
      data: candles
    });
  } catch (error) {
    logger.error('Candles endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/positions
 * Get all open positions
 */
router.get('/positions', async (req, res) => {
  try {
    const positions = await bybitService.getPositions();
    res.json({
      success: true,
      data: positions,
      count: positions.length
    });
  } catch (error) {
    logger.error('Positions endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/order
 * Place a market order
 * Body: {side: "Buy"/"Sell", qty: number}
 */
router.post('/order', async (req, res) => {
  try {
    const { side, qty, symbol = 'BTCUSDT', stopLoss, takeProfit } = req.body;

    // Validation
    if (!side || !qty) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: side, qty'
      });
    }

    if (qty <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be greater than 0'
      });
    }

    const order = await bybitService.placeOrder(symbol, side, qty, {
      stopLoss,
      takeProfit
    });

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    logger.error('Order endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/order/cancel
 * Cancel an open order
 * Body: {orderId: string, symbol: string}
 */
router.post('/order/cancel', async (req, res) => {
  try {
    const { orderId, symbol = 'BTCUSDT' } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        error: 'Missing orderId'
      });
    }

    const result = await bybitService.cancelOrder(orderId, symbol);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Cancel order error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/position/close
 * Close an open position
 * Body: {symbol: string, side: string}
 */
router.post('/position/close', async (req, res) => {
  try {
    const { symbol = 'BTCUSDT' } = req.body;

    const result = await bybitService.closePosition(symbol);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Close position error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/orders
 * Get order history
 * Query params: symbol, limit
 */
router.get('/orders', async (req, res) => {
  try {
    const { symbol = 'BTCUSDT', limit = 50 } = req.query;
    const orders = await bybitService.getOrderHistory(symbol, parseInt(limit));

    res.json({
      success: true,
      data: orders,
      count: orders.length
    });
  } catch (error) {
    logger.error('Orders endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /api/status
 * Get bot status and health check
 */
router.get('/status', async (req, res) => {
  try {
    // Check Bybit API connectivity
    const price = await bybitService.getPrice('BTCUSDT');
    
    res.json({
      success: true,
      status: 'online',
      timestamp: Date.now(),
      btcPrice: price.price,
      version: '1.0.0',
      apis: {
        bybit: 'connected',
        ai: 'available'
      }
    });
  } catch (error) {
    logger.error('Status endpoint error:', error.message);
    res.status(500).json({
      success: false,
      status: 'offline',
      error: error.message
    });
  }
});

module.exports = router;
