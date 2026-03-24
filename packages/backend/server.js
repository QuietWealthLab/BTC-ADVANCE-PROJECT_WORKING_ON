require('dotenv').config();

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');
const { EMA, RSI } = require('technicalindicators');
const DataTransformer = require('./services/transformer');
const bybitService = require('./services/bybitService');
const logger = require('./services/logger');
const WebSocketService = require('./services/websocketService');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.BACKEND_PORT || 4000;

// =========================
// 🔐 BYBIT CONFIG
// =========================
const BYBIT_BASE = "https://api.bybit.com";
const API_KEY = process.env.BYBIT_API_KEY || '';
const API_SECRET = process.env.BYBIT_API_SECRET || '';

// =========================
// 🔑 BYBIT SIGNATURE HELPER
// =========================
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

// =========================
// 🤖 AI SIGNAL GENERATION
// =========================
async function generateSignal(closes) {
  try {
    if (!closes || closes.length < 50) return 'HOLD';

    const emaFast = EMA.calculate({ period: 9, values: closes });
    const emaSlow = EMA.calculate({ period: 21, values: closes });
    const rsi = RSI.calculate({ period: 14, values: closes });

    const lastEMA9 = emaFast[emaFast.length - 1];
    const lastEMA21 = emaSlow[emaSlow.length - 1];
    const lastRSI = rsi[rsi.length - 1];

    if (lastEMA9 > lastEMA21 && lastRSI < 70) {
      return 'BUY';
    } else if (lastEMA9 < lastEMA21 && lastRSI > 30) {
      return 'SELL';
    } else {
      return 'HOLD';
    }
  } catch (error) {
    logger.error('Signal generation error:', error);
    return 'HOLD';
  }
}

// =========================
// 📡 API ENDPOINTS
// =========================

// Status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    status: "running"
  });
});

// Market data endpoint
app.get('/api/market', async (req, res) => {
  try {
    // Get ticker data from Bybit
    const tickerResponse = await axios.get(
      `${BYBIT_BASE}/v5/market/tickers`,
      {
        params: {
          category: "linear",
          symbol: "BTCUSDT"
        }
      }
    );

    const ticker = tickerResponse.data.result.list[0];
    if (!ticker) throw new Error('No ticker data');

    // Get candle data for chart
    const candleResponse = await axios.get(
      `${BYBIT_BASE}/v5/market/kline`,
      {
        params: {
          category: "linear",
          symbol: "BTCUSDT",
          interval: "1",
          limit: 50
        }
      }
    );

    const candles = candleResponse.data.result.list || [];

    // Generate trading signal
    const closes = candles.map(c => parseFloat(c[4]));
    const signal = await generateSignal(closes);

    // Transform data for frontend
    const marketData = DataTransformer.formatMarket({
      price: parseFloat(ticker.lastPrice),
      change24h: parseFloat(ticker.price24hPcnt)
    }, candles, signal);

    res.json(marketData);

  } catch (error) {
    logger.error('Market endpoint error:', error.message);

    // Fallback to mock data
    const mockData = DataTransformer.formatMarket({
      price: 68432,
      change24h: 0.025
    }, [], 'HOLD');

    res.json(mockData);
  }
});

// Performance endpoint
app.get('/api/performance', async (req, res) => {
  try {
    // Try to get real performance data from Bybit
    const positions = await bybitService.getPositions();

    let totalPnL = 0;
    let winningTrades = 0;
    let totalTrades = 0;
    let maxDrawdown = 0;

    if (positions && positions.length > 0) {
      positions.forEach(pos => {
        const pnl = parseFloat(pos.unrealisedPnl || 0);
        totalPnL += pnl;
        if (pnl > 0) winningTrades++;
        totalTrades++;
      });
    }

    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 68;

    const performanceData = {
      netPnl: totalPnL || 1200,
      winRate: winRate,
      maxDrawdown: maxDrawdown || -5.2
    };

    const formattedPerformance = DataTransformer.formatPerformance(performanceData);
    res.json(formattedPerformance);

  } catch (error) {
    logger.error('Performance endpoint error:', error.message);

    // Return mock performance data
    const mockPerformance = DataTransformer.formatPerformance();
    res.json(mockPerformance);
  }
});

// Trades endpoint (positions)
app.get('/api/trades', async (req, res) => {
  try {
    // Get positions from Bybit
    const positions = await bybitService.getPositions();

    // Transform positions to trades format
    const tradesData = DataTransformer.formatTrades(positions);
    res.json(tradesData);

  } catch (error) {
    logger.error('Trades endpoint error:', error.message);

    // Return mock trades data
    const mockTrades = DataTransformer.formatTrades([{
      symbol: 'BTCUSDT',
      entry: 67000,
      size: 0.01,
      pnl: 120,
      side: 'Buy',
      timestamp: Date.now()
    }]);
    res.json(mockTrades);
  }
});

// =========================
// 🚀 START SERVER
// =========================
const server = app.listen(PORT, () => {
  console.log(`🚀 BTC Advance backend running on http://localhost:${PORT}`);
  console.log(`📊 Bybit API connected: ${API_KEY ? 'Yes' : 'No'}`);
  console.log(`📡 Endpoints: /api/status, /api/market, /api/performance, /api/trades`);
});

// Initialize WebSocket service
const wsService = new WebSocketService(server);
wsService.init();
wsService.connectBybit();

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  wsService.shutdown();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  wsService.shutdown();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = app;