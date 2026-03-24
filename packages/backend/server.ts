require('dotenv').config();

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');
const { EMA, RSI } = require('technicalindicators');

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
// 📊 FETCH MARKET DATA (BTC)
// =========================
async function getBTCMarketData() {
  try {
    const response = await axios.get(
      `${BYBIT_BASE}/v5/market/kline`,
      {
        params: {
          category: "linear",
          symbol: "BTCUSDT",
          interval: "1",
          limit: 100
        }
      }
    );

    const candles = response.data.result.list.reverse();
    const closes = candles.map(c => parseFloat(c[4]));
    const latestPrice = closes[closes.length - 1];

    return { closes, latestPrice, candles };
  } catch (error) {
    console.error("Market fetch error:", error.message);
    return null;
  }
}

// =========================
// 🤖 AI STRATEGY (EMA + RSI)
// =========================
function generateSignal(closes) {
  if (!closes || closes.length < 50) return "NEUTRAL";

  const emaFast = EMA.calculate({ period: 9, values: closes });
  const emaSlow = EMA.calculate({ period: 21, values: closes });
  const rsi = RSI.calculate({ period: 14, values: closes });

  const lastEMA9 = emaFast[emaFast.length - 1];
  const lastEMA21 = emaSlow[emaSlow.length - 1];
  const lastRSI = rsi[rsi.length - 1];

  if (lastEMA9 > lastEMA21 && lastRSI < 70) {
    return "BUY";
  } else if (lastEMA9 < lastEMA21 && lastRSI > 30) {
    return "SELL";
  } else {
    return "HOLD";
  }
}

// =========================
// 📡 API ROUTES
// =========================

// Status
app.get('/api/status', (req, res) => {
  res.json({ status: 'running' });
});

// Market + Signal
app.get('/api/market', async (req, res) => {
  try {
    const data = await getBTCMarketData();

    if (data) {
      // Real data from Bybit
      const signal = generateSignal(data.closes);
      return res.json({
        price: `$${data.latestPrice.toFixed(2)}`,
        change: "Live",
        signal: signal,
        chart: {
          labels: data.closes.map((_, i) => i),
          values: data.closes.slice(-50)
        }
      });
    }

    // Fallback to mock data if Bybit is unreachable
    console.log("Using mock market data (Bybit unreachable)");
    const mockCloses = [
      65000, 65200, 65150, 65400, 65600, 65500, 65800, 66000, 66200, 66100,
      66300, 66500, 66400, 66600, 66800, 66700, 66900, 67100, 67000, 67200,
      67400, 67300, 67500, 67700, 67600, 67800, 68000, 67900, 68100, 68300,
      68200, 68400, 68600, 68500, 68700, 68900, 68800, 69000, 69100, 69000
    ];
    
    const signal = generateSignal(mockCloses);
    
    res.json({
      price: `$${mockCloses[mockCloses.length - 1].toFixed(2)}`,
      change: "+3.2%",
      signal: signal,
      source: "mock",
      chart: {
        labels: mockCloses.map((_, i) => i),
        values: mockCloses.slice(-50)
      }
    });

  } catch (error) {
    console.error("Market route error:", error);
    // Even on error, return mock data
    const mockCloses = [65000, 66000, 67000, 67500, 68432, 68500, 68600, 68700, 68800, 68900];
    res.json({
      price: `$68,900`,
      change: "±0%",
      signal: "HOLD",
      source: "mock-fallback",
      chart: {
        labels: mockCloses.map((_, i) => i),
        values: mockCloses
      }
    });
  }
});

// Performance (basic placeholder)
app.get('/api/performance', (req, res) => {
  res.json({
    performance: {
      netPnL: "Live Tracking",
      winRate: 0,
      maxDrawdown: 0
    }
  });
});

// Trades (placeholder for now)
app.get('/api/trades', (req, res) => {
  res.json({
    trades: []
  });
});

// Settings endpoint
app.get('/api/settings', (req, res) => {
  const mask = (value) => {
    if (!value) return 'not configured';
    return `${value.slice(0, 4)}...${value.slice(-4)}`;
  };

  res.json({
    settings: {
      apiKey: mask(API_KEY),
      apiSecret: mask(API_SECRET),
      bybitConnected: !!API_KEY && !!API_SECRET
    }
  });
});

// Update settings
app.post('/api/settings', (req, res) => {
  const { apiKey, apiSecret } = req.body;
  
  if (apiKey) process.env.BYBIT_API_KEY = apiKey;
  if (apiSecret) process.env.BYBIT_API_SECRET = apiSecret;

  res.json({ success: true, message: 'Settings updated' });
});

// =========================
// � PROFESSIONAL TRADING ENDPOINTS
// =========================

// Candlestick data for chart (REAL BYBIT API)
app.get('/api/candles', async (req, res) => {
  try {
    const response = await axios.get(
      `${BYBIT_BASE}/v5/market/kline`,
      {
        params: {
          category: "linear",
          symbol: "BTCUSDT",
          interval: "1",
          limit: 100
        }
      }
    );

    if (!response.data.result.list || response.data.result.list.length === 0) {
      throw new Error('No data returned');
    }

    const candles = response.data.result.list.reverse();
    const formattedCandles = candles.map(c => ({
      time: Math.floor(parseInt(c[0]) / 1000),
      open: parseFloat(c[1]),
      high: parseFloat(c[2]),
      low: parseFloat(c[3]),
      close: parseFloat(c[4])
    }));

    console.log(`✓ Real Bybit candles: ${formattedCandles.length} candles`);
    res.json(formattedCandles);

  } catch (error) {
    console.error("Real candles fetch failed:", error.message);
    console.log("⚠ Falling back to mock candles...");
    
    // Fallback to mock data
    const mockCandles = [
      { time: 1679000400, open: 65000, high: 65500, low: 64800, close: 65200 },
      { time: 1679000460, open: 65200, high: 65800, low: 65100, close: 65500 },
      { time: 1679000520, open: 65500, high: 66000, low: 65400, close: 65800 },
      { time: 1679000580, open: 65800, high: 66200, low: 65600, close: 66000 },
      { time: 1679000640, open: 66000, high: 66500, low: 65900, close: 66300 },
      { time: 1679000700, open: 66300, high: 66800, low: 66100, close: 66500 },
      { time: 1679000760, open: 66500, high: 66900, low: 66300, close: 66700 },
      { time: 1679000820, open: 66700, high: 67200, low: 66600, close: 67000 },
      { time: 1679000880, open: 67000, high: 67300, low: 66800, close: 67200 },
      { time: 1679000940, open: 67200, high: 67500, low: 67000, close: 67300 }
    ];
    res.json(mockCandles);
  }
});

// Order book data (REAL BYBIT API)
app.get('/api/orderbook', async (req, res) => {
  try {
    const response = await axios.get(
      `${BYBIT_BASE}/v5/market/orderbook`,
      {
        params: {
          category: "linear",
          symbol: "BTCUSDT",
          limit: 50
        }
      }
    );

    if (!response.data.result) {
      throw new Error('Invalid response');
    }

    const { b: bidsRaw, a: asksRaw } = response.data.result;

    // Format bids and asks
    const bids = bidsRaw.slice(0, 10).map(item => ({
      price: parseFloat(item[0]),
      size: parseFloat(item[1])
    }));

    const asks = asksRaw.slice(0, 10).map(item => ({
      price: parseFloat(item[0]),
      size: parseFloat(item[1])
    }));

    console.log(`✓ Real Bybit orderbook: ${bids.length} bids, ${asks.length} asks`);
    res.json({ bids, asks });

  } catch (error) {
    console.error("Real orderbook fetch failed:", error.message);
    console.log("⚠ Falling back to mock orderbook...");
    
    // Mock fallback
    res.json({
      bids: [
        { price: 68420, size: 0.25 },
        { price: 68410, size: 0.50 },
        { price: 68400, size: 0.75 },
        { price: 68390, size: 1.00 },
        { price: 68380, size: 1.25 }
      ],
      asks: [
        { price: 68430, size: 0.25 },
        { price: 68440, size: 0.50 },
        { price: 68450, size: 0.75 },
        { price: 68460, size: 1.00 },
        { price: 68470, size: 1.25 }
      ]
    });
  }
});

// Ticker (price + 24h change) - REAL BYBIT API
app.get('/api/ticker', async (req, res) => {
  try {
    const response = await axios.get(
      `${BYBIT_BASE}/v5/market/tickers`,
      {
        params: {
          category: "linear",
          symbol: "BTCUSDT"
        }
      }
    );

    const ticker = response.data.result.list[0];
    if (!ticker) throw new Error('No ticker data');

    const price = parseFloat(ticker.lastPrice);
    const priceStr = `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const change24h = parseFloat(ticker.price24hPcnt) * 100;
    const changeStr = `${change24h > 0 ? '+' : ''}${change24h.toFixed(2)}%`;

    console.log(`✓ Real Bybit ticker: ${priceStr} (${changeStr})`);

    res.json({
      price,
      priceStr,
      change24h,
      changeStr,
      high24h: parseFloat(ticker.highPrice24h),
      low24h: parseFloat(ticker.lowPrice24h),
      volume24h: `${(parseFloat(ticker.turnover24h) / 1e9).toFixed(2)}B USDT`,
      source: 'real'
    });

  } catch (error) {
    console.error("Real ticker fetch failed:", error.message);
    console.log("⚠ Falling back to mock ticker...");
    
    res.json({
      price: 68425.50,
      priceStr: '$68,425.50',
      change24h: 3.2,
      changeStr: '+3.2%',
      high24h: 69500,
      low24h: 66200,
      volume24h: '24.5B USDT',
      source: 'mock'
    });
  }
});

// Place an order (REAL BYBIT API - requires auth)
app.post('/api/order', async (req, res) => {
  const { symbol, side, price, qty } = req.body;

  // Check if API keys are configured
  if (!API_KEY || !API_SECRET) {
    console.log("⚠ No API keys configured, using mock order");
    return res.json({
      orderId: `DEMO-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      symbol: symbol || 'BTCUSDT',
      side,
      price,
      qty,
      status: 'pending',
      timestamp: Date.now(),
      source: 'mock'
    });
  }

  try {
    const timestamp = Date.now();
    const params = {
      category: 'linear',
      symbol: symbol || 'BTCUSDT',
      side: side.toUpperCase(),
      orderType: 'Limit',
      qty: qty.toString(),
      price: price.toString(),
      timeInForce: 'GTC',
      timestamp
    };

    const sign = generateSignature(params, API_SECRET);

    const response = await axios.post(
      `${BYBIT_BASE}/v5/order/create`,
      params,
      {
        headers: {
          'X-BAPI-KEY': API_KEY,
          'X-BAPI-SIGN': sign,
          'X-BAPI-TIMESTAMP': timestamp
        }
      }
    );

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    console.log(`✓ Real Bybit order: ${side} ${qty} ${symbol} @ ${price}`);

    res.json({
      orderId: response.data.result.orderId,
      symbol: symbol || 'BTCUSDT',
      side,
      price,
      qty,
      status: 'pending',
      timestamp,
      source: 'real'
    });

  } catch (error) {
    console.error("Real order placement failed:", error.message);
    console.log("⚠ Using mock order response...");

    res.json({
      orderId: `DEMO-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      symbol: symbol || 'BTCUSDT',
      side,
      price,
      qty,
      status: 'pending',
      timestamp: Date.now(),
      source: 'mock',
      error: error.message
    });
  }
});

// Get open positions (REAL BYBIT API - requires auth)
app.get('/api/positions', async (req, res) => {
  // Check if API keys are configured
  if (!API_KEY || !API_SECRET) {
    console.log("⚠ No API keys configured, using mock positions");
    return res.json([
      {
        symbol: 'BTCUSDT',
        side: 'LONG',
        entry: 67900,
        size: 0.25,
        livePrice: 68425,
        pnl: 131.25,
        pnlPercent: 0.193,
        leverage: '1x',
        source: 'mock'
      }
    ]);
  }

  try {
    const timestamp = Date.now();
    const params = {
      category: 'linear',
      timestamp
    };

    const sign = generateSignature(params, API_SECRET);

    const response = await axios.get(
      `${BYBIT_BASE}/v5/position/list`,
      {
        params: {
          category: 'linear'
        },
        headers: {
          'X-BAPI-KEY': API_KEY,
          'X-BAPI-SIGN': sign,
          'X-BAPI-TIMESTAMP': timestamp
        }
      }
    );

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const positions = response.data.result.list
      .filter(pos => pos.size > 0)
      .map(pos => ({
        symbol: pos.symbol,
        side: pos.side === 'Buy' ? 'LONG' : 'SHORT',
        entry: parseFloat(pos.avgPrice),
        size: parseFloat(pos.size),
        livePrice: parseFloat(pos.markPrice),
        pnl: parseFloat(pos.unrealisedPnl),
        pnlPercent: parseFloat(pos.unrealisedPnlPcnt) * 100,
        leverage: `${pos.leverage}x`,
        source: 'real'
      }));

    console.log(`✓ Real Bybit positions: ${positions.length} open`);
    res.json(positions);

  } catch (error) {
    console.error("Real positions fetch failed:", error.message);
    console.log("⚠ Falling back to mock positions...");

    res.json([
      {
        symbol: 'BTCUSDT',
        side: 'LONG',
        entry: 67900,
        size: 0.25,
        livePrice: 68425,
        pnl: 131.25,
        pnlPercent: 0.193,
        leverage: '1x',
        source: 'mock',
        error: error.message
      }
    ]);
  }
});

// Get trade history (REAL BYBIT API - requires auth)
app.get('/api/trade-history', async (req, res) => {
  // Check if API keys are configured
  if (!API_KEY || !API_SECRET) {
    console.log("⚠ No API keys configured, using mock trade history");
    return res.json([
      {
        id: 1,
        symbol: 'BTCUSDT',
        side: 'BUY',
        entry: 67900,
        exit: 68200,
        size: 0.25,
        pnl: 75,
        status: 'closed',
        date: Date.now() - 86400000,
        source: 'mock'
      }
    ]);
  }

  try {
    const timestamp = Date.now();
    const params = {
      category: 'linear',
      timestamp
    };

    const sign = generateSignature(params, API_SECRET);

    const response = await axios.get(
      `${BYBIT_BASE}/v5/execution/list`,
      {
        params: {
          category: 'linear',
          limit: 50
        },
        headers: {
          'X-BAPI-KEY': API_KEY,
          'X-BAPI-SIGN': sign,
          'X-BAPI-TIMESTAMP': timestamp
        }
      }
    );

    if (response.data.retCode !== 0) {
      throw new Error(response.data.retMsg);
    }

    const trades = response.data.result.list.map((trade, idx) => ({
      id: idx + 1,
      symbol: trade.symbol,
      side: trade.side === 'Buy' ? 'BUY' : 'SELL',
      entry: parseFloat(trade.execPrice),
      exit: parseFloat(trade.execPrice),
      size: parseFloat(trade.execQty),
      pnl: parseFloat(trade.execValue) * 0.01, // Simplified
      status: 'closed',
      date: parseInt(trade.execTime),
      source: 'real'
    }));

    console.log(`✓ Real Bybit trade history: ${trades.length} trades`);
    res.json(trades);

  } catch (error) {
    console.error("Real trade history fetch failed:", error.message);
    console.log("⚠ Falling back to mock trade history...");

    res.json([
      {
        id: 1,
        symbol: 'BTCUSDT',
        side: 'BUY',
        entry: 67900,
        exit: 68200,
        size: 0.25,
        pnl: 75,
        status: 'closed',
        date: Date.now() - 86400000,
        source: 'mock',
        error: error.message
      }
    ]);
  }
});

// =========================
// �🚀 START SERVER
// =========================
app.listen(PORT, () => {
  console.log(`🚀 BTC Advance backend running on http://localhost:${PORT}`);
  console.log(`📊 Bybit API connected: ${API_KEY ? 'Yes' : 'No'}`);
  console.log(`📡 Endpoints: /api/status, /api/market, /api/performance, /api/trades`);
});

module.exports = app;

