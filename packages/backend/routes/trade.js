/**
 * Trading Routes
 * - POST /api/order - Place orders
 * - GET /api/positions - Get positions
 * - GET /api/trades - Get trade history
 * - POST /api/order/cancel - Cancel orders
 */

const express = require('express');
const router = express.Router();
const bybitService = require('../services/bybitService');
const RiskManager = require('../services/riskManager');
const riskManager = new RiskManager();
const logger = require('../services/logger');

/**
 * POST /api/order
 * Place a trading order with risk management
 * Body: { side: "Buy"/"Sell", qty?: number, useRisk?: boolean }
 */
router.post('/order', async (req, res) => {
  try {
    const { side, qty, useRisk = true, price, orderType = 'Market' } = req.body;

    if (!side || !['Buy', 'Sell', 'BUY', 'SELL'].includes(side)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid side. Must be "Buy" or "Sell"'
      });
    }

    // Get current price for risk calculation
    const priceData = await bybitService.getPrice('BTCUSDT');
    const currentPrice = price || priceData.price;

    // Get balance for risk calculation
    let balance = 1000; // Default fallback
    try {
      const balanceData = await bybitService.getBalance();
      balance = balanceData.totalBalance;
    } catch (error) {
      logger.warn('Could not fetch balance, using fallback:', error.message);
    }

    let finalQty = qty;
    let riskParams = null;

    // Calculate risk if requested and no qty provided
    if (useRisk && !qty) {
      riskParams = riskManager.calculatePositionSize(balance, currentPrice, currentPrice * 0.98); // 2% stop loss

      if (!riskManager.validatePosition(balance, 0, riskParams.positionSize, currentPrice).isValid) {
        return res.status(400).json({
          success: false,
          error: 'Trade rejected by risk management'
        });
      }

      finalQty = riskParams.positionSize;
    } else if (!qty) {
      return res.status(400).json({
        success: false,
        error: 'Quantity required when useRisk is false'
      });
    }

    // Place the order
    const orderOptions = {
      orderType,
      price: orderType === 'Limit' ? price : undefined
    };

    // Add risk parameters if calculated
    if (riskParams) {
      orderOptions.stopLoss = riskParams.stopLoss;
      orderOptions.takeProfit = riskParams.takeProfit;
    }

    const order = await bybitService.placeOrder('BTCUSDT', side, finalQty, orderOptions);

    res.json({
      success: true,
      data: {
        ...order,
        riskParams
      }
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
 * GET /api/positions
 * Get all open positions
 */
router.get('/positions', async (req, res) => {
  try {
    const positions = await bybitService.getPositions();
    res.json({
      success: true,
      data: positions
    });
  } catch (error) {
    logger.error('Positions endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch positions'
    });
  }
});

/**
 * GET /api/trades
 * Get trade history and performance
 */
router.get('/trades', async (req, res) => {
  try {
    const positions = await bybitService.getPositions();

    // Transform positions to trade format
    const trades = positions.map(pos => ({
      id: pos.symbol + '_' + pos.updatedTime,
      symbol: pos.symbol,
      side: pos.side,
      size: pos.size,
      entryPrice: pos.entryPrice,
      markPrice: pos.markPrice,
      pnl: pos.pnl,
      pnlPercent: pos.pnlPercent,
      timestamp: pos.updatedTime
    }));

    // Calculate performance metrics
    const totalPnL = trades.reduce((sum, trade) => sum + trade.pnl, 0);
    const winningTrades = trades.filter(trade => trade.pnl > 0).length;
    const winRate = trades.length > 0 ? (winningTrades / trades.length) * 100 : 0;

    res.json({
      success: true,
      data: {
        trades,
        performance: {
          totalPnL,
          winRate,
          totalTrades: trades.length
        }
      }
    });

  } catch (error) {
    logger.error('Trades endpoint error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch trades'
    });
  }
});

/**
 * POST /api/order/cancel
 * Cancel an open order
 * Body: { orderId: string, symbol?: string }
 */
router.post('/order/cancel', async (req, res) => {
  try {
    const { orderId, symbol = 'BTCUSDT' } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        error: 'Order ID required'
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
 * Body: { symbol?: string }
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

module.exports = router;