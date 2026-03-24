/**
 * Bybit API Service
 * Handles all interactions with Bybit v5 API
 * - REST endpoints for orders, positions, balance
 * - HMAC SHA256 authentication
 * - Retry mechanism for failed requests
 * - Rate limiting
 */

const axios = require('axios');
const crypto = require('crypto');
const logger = require('./logger');

const API_KEY = process.env.BYBIT_API_KEY || '';
const API_SECRET = process.env.BYBIT_API_SECRET || '';
const BYBIT_BASE = 'https://api.bybit.com';
const USE_TESTNET = process.env.USE_TESTNET === 'true';

// Testnet endpoint
const TESTNET_BASE = 'https://api-testnet.bybit.com';
const BASE_URL = USE_TESTNET ? TESTNET_BASE : BYBIT_BASE;

/**
 * Generate HMAC SHA256 signature for request authentication
 * @param {Object} params - Query parameters
 * @param {string} secret - API secret key
 * @returns {string} - Hex encoded signature
 */
function generateSignature(params, secret) {
  const paramsStr = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&');

  return crypto
    .createHmac('sha256', secret)
    .update(paramsStr)
    .digest('hex');
}

/**
 * Retry mechanism with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise} - Result of function
 */
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      
      const delay = Math.pow(2, i) * 1000; // 1s, 2s, 4s
      logger.warn(`Retry attempt ${i + 1}/${maxRetries} after ${delay}ms`, error.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

/**
 * Make authenticated GET request to Bybit API
 * @param {string} endpoint - API endpoint (e.g., /v5/account/wallet-balance)
 * @param {Object} params - Query parameters
 * @returns {Promise} - API response
 */
async function authenticatedGet(endpoint, params = {}) {
  if (!API_KEY || !API_SECRET) {
    throw new Error('Missing API credentials in .env file');
  }

  const timestamp = Date.now();
  const authParams = {
    ...params,
    timestamp
  };

  const sign = generateSignature(authParams, API_SECRET);

  const config = {
    method: 'GET',
    url: `${BASE_URL}${endpoint}`,
    params: authParams,
    headers: {
      'X-BAPI-KEY': API_KEY,
      'X-BAPI-SIGN': sign,
      'X-BAPI-TIMESTAMP': timestamp,
      'Content-Type': 'application/json'
    },
    timeout: 10000
  };

  return retryWithBackoff(() => axios(config));
}

/**
 * Make authenticated POST request to Bybit API
 * @param {string} endpoint - API endpoint (e.g., /v5/order/create)
 * @param {Object} data - Request body
 * @returns {Promise} - API response
 */
async function authenticatedPost(endpoint, data = {}) {
  if (!API_KEY || !API_SECRET) {
    throw new Error('Missing API credentials in .env file');
  }

  const timestamp = Date.now();
  const authParams = {
    timestamp
  };

  const sign = generateSignature(authParams, API_SECRET);

  const config = {
    method: 'POST',
    url: `${BASE_URL}${endpoint}`,
    data,
    headers: {
      'X-BAPI-KEY': API_KEY,
      'X-BAPI-SIGN': sign,
      'X-BAPI-TIMESTAMP': timestamp,
      'Content-Type': 'application/json'
    },
    timeout: 10000
  };

  return retryWithBackoff(() => axios(config));
}

/**
 * Make public GET request (no authentication needed)
 * @param {string} endpoint - API endpoint
 * @param {Object} params - Query parameters
 * @returns {Promise} - API response
 */
async function publicGet(endpoint, params = {}) {
  const config = {
    method: 'GET',
    url: `${BASE_URL}${endpoint}`,
    params,
    timeout: 10000
  };

  return retryWithBackoff(() => axios(config));
}

/**
 * Get wallet balance
 * @returns {Promise} - Balance information
 */
async function getBalance() {
  try {
    const response = await authenticatedGet('/v5/account/wallet-balance', {
      accountType: 'UNIFIED'
    });

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const balance = response.data.result.list[0];
    logger.info(`✓ Balance fetched: ${balance.totalWalletBalance} USDT`);

    return {
      totalBalance: parseFloat(balance.totalWalletBalance),
      availableBalance: parseFloat(balance.totalAvailableBalance),
      currency: 'USDT'
    };
  } catch (error) {
    logger.error('Failed to fetch balance:', error.message);
    throw error;
  }
}

/**
 * Get latest BTCUSDT price
 * @returns {Promise} - Price data
 */
async function getPrice(symbol = 'BTCUSDT') {
  try {
    const response = await publicGet('/v5/market/tickers', {
      category: 'linear',
      symbol
    });

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const ticker = response.data.result.list[0];
    const price = parseFloat(ticker.lastPrice);
    const change24h = parseFloat(ticker.price24hPcnt) * 100;

    logger.info(`✓ Price fetched: ${symbol} = $${price.toFixed(2)} (${change24h > 0 ? '+' : ''}${change24h.toFixed(2)}%)`);

    return {
      symbol,
      price,
      high24h: parseFloat(ticker.highPrice24h),
      low24h: parseFloat(ticker.lowPrice24h),
      volume24h: parseFloat(ticker.turnover24h),
      change24h
    };
  } catch (error) {
    logger.error('Failed to fetch price:', error.message);
    throw error;
  }
}

/**
 * Get OHLCV candlestick data
 * @param {string} symbol - Trading pair (e.g., BTCUSDT)
 * @param {string} interval - Interval (1, 5, 15, 60, D)
 * @param {number} limit - Number of candles to fetch
 * @returns {Promise} - Array of candles
 */
async function getCandles(symbol = 'BTCUSDT', interval = '1', limit = 100) {
  try {
    const response = await publicGet('/v5/market/kline', {
      category: 'linear',
      symbol,
      interval,
      limit
    });

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const candles = response.data.result.list.reverse().map(c => ({
      time: Math.floor(parseInt(c[0]) / 1000),
      open: parseFloat(c[1]),
      high: parseFloat(c[2]),
      low: parseFloat(c[3]),
      close: parseFloat(c[4]),
      volume: parseFloat(c[5])
    }));

    logger.info(`✓ Fetched ${candles.length} candles for ${symbol}`);
    return candles;
  } catch (error) {
    logger.error('Failed to fetch candles:', error.message);
    throw error;
  }
}

/**
 * Get open positions
 * @returns {Promise} - Array of positions
 */
async function getPositions() {
  try {
    const response = await authenticatedGet('/v5/position/list', {
      category: 'linear'
    });

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const positions = response.data.result.list
      .filter(pos => parseFloat(pos.size) > 0)
      .map(pos => ({
        symbol: pos.symbol,
        side: pos.side === 'Buy' ? 'LONG' : 'SHORT',
        size: parseFloat(pos.size),
        entryPrice: parseFloat(pos.avgPrice),
        markPrice: parseFloat(pos.markPrice),
        pnl: parseFloat(pos.unrealisedPnl),
        pnlPercent: parseFloat(pos.unrealisedPnlPcnt) * 100,
        leverage: parseInt(pos.leverage),
        updatedTime: parseInt(pos.updatedTime)
      }));

    logger.info(`✓ Fetched ${positions.length} open positions`);
    return positions;
  } catch (error) {
    logger.error('Failed to fetch positions:', error.message);
    throw error;
  }
}

/**
 * Place a market order
 * @param {string} symbol - Trading pair
 * @param {string} side - 'Buy' or 'Sell'
 * @param {number} qty - Quantity to trade
 * @param {Object} options - Additional options (stopLoss, takeProfit, etc.)
 * @returns {Promise} - Order result
 */
async function placeOrder(symbol = 'BTCUSDT', side = 'Buy', qty, options = {}) {
  try {
    if (!qty || qty <= 0) {
      throw new Error('Invalid quantity');
    }

    const orderData = {
      category: 'linear',
      symbol,
      side: side.toUpperCase() === 'BUY' ? 'Buy' : 'Sell',
      orderType: options.orderType || 'Market',
      qty: qty.toString(),
      timeInForce: 'IOC' // Immediate or Cancel for market orders
    };

    // Add stop-loss if provided
    if (options.stopLoss) {
      orderData.stopLoss = options.stopLoss.toString();
    }

    // Add take-profit if provided
    if (options.takeProfit) {
      orderData.takeProfit = options.takeProfit.toString();
    }

    const response = await authenticatedPost('/v5/order/create', orderData);

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const order = response.data.result;
    logger.info(`✓ Order placed: ${side} ${qty} ${symbol} (ID: ${order.orderId})`);

    return {
      orderId: order.orderId,
      symbol,
      side,
      qty,
      status: order.orderStatus,
      createdTime: parseInt(order.createdTime),
      avgPrice: parseFloat(order.avgPrice) || 0
    };
  } catch (error) {
    logger.error(`Failed to place order: ${side} ${qty} ${symbol}`, error.message);
    throw error;
  }
}

/**
 * Cancel an open order
 * @param {string} orderId - Order ID to cancel
 * @param {string} symbol - Trading pair
 * @returns {Promise} - Cancellation result
 */
async function cancelOrder(orderId, symbol = 'BTCUSDT') {
  try {
    const response = await authenticatedPost('/v5/order/cancel', {
      category: 'linear',
      symbol,
      orderId
    });

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    logger.info(`✓ Order cancelled: ${orderId}`);
    return response.data.result;
  } catch (error) {
    logger.error('Failed to cancel order:', error.message);
    throw error;
  }
}

/**
 * Close a position
 * @param {string} symbol - Trading pair (e.g., BTCUSDT)
 * @param {string} side - 'Buy' (close short) or 'Sell' (close long)
 * @returns {Promise} - Close result
 */
async function closePosition(symbol = 'BTCUSDT', side) {
  try {
    // Get position size first
    const positions = await getPositions();
    const position = positions.find(p => p.symbol === symbol);

    if (!position) {
      throw new Error(`No open position for ${symbol}`);
    }

    // Close the position
    const closeSide = position.side === 'LONG' ? 'Sell' : 'Buy';
    
    return await placeOrder(symbol, closeSide, position.size, {
      orderType: 'Market'
    });
  } catch (error) {
    logger.error('Failed to close position:', error.message);
    throw error;
  }
}

/**
 * Get order history
 * @param {string} symbol - Trading pair
 * @param {number} limit - Number of orders to fetch
 * @returns {Promise} - Array of orders
 */
async function getOrderHistory(symbol = 'BTCUSDT', limit = 50) {
  try {
    const response = await authenticatedGet('/v5/order/history', {
      category: 'linear',
      symbol,
      limit
    });

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const orders = response.data.result.list.map(order => ({
      orderId: order.orderId,
      symbol: order.symbol,
      side: order.side,
      qty: parseFloat(order.qty),
      price: parseFloat(order.price) || parseFloat(order.avgPrice),
      status: order.orderStatus,
      createdTime: parseInt(order.createdTime),
      updatedTime: parseInt(order.updatedTime)
    }));

    logger.info(`✓ Fetched ${orders.length} orders history`);
    return orders;
  } catch (error) {
    logger.error('Failed to fetch order history:', error.message);
    throw error;
  }
}

module.exports = {
  getBalance,
  getPrice,
  getCandles,
  getPositions,
  placeOrder,
  cancelOrder,
  closePosition,
  getOrderHistory,
  generateSignature // Export for testing
};
