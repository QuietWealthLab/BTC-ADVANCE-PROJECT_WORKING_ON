const express = require('express');
const cron = require('node-cron');
const winston = require('winston');

const { marketDataService } = require('./services/marketData');
const { indicatorService } = require('./services/indicators');
const { strategyService } = require('./services/strategy');
const { riskManager } = require('./services/riskManager');
const { tradeExecutor } = require('./services/tradeExecutor');
const { aiClient } = require('./services/aiClient');
const { runBacktestOnce } = require('./backtest');
const { SyntheticDataGenerator } = require('./generateSyntheticData');
const { get: getConfig, set: setConfig } = require('./services/configService');

require('dotenv').config();

const app = express();
app.use(express.json());

// Logger setup
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}

// Global logger
global.logger = logger;

// Simple in-memory order/trade store for demo mode (no exchange connectivity)
const orders = [];
const trades = [];
let tradingEnabled = true;

app.get('/api/status', (req, res) => {
  res.json({ status: 'running' });
});

app.get('/api/trades', async (req, res) => {
  // TODO: Load from persistent storage or exchange positions
  res.json({ trades: [] });
});

app.get('/api/performance', async (req, res) => {
  // TODO: Compute and return daily performance metrics
  res.json({ performance: { winRate: 0, profit: 0 } });
});

app.get('/api/market', async (req, res) => {
  try {
    const data = await marketDataService.getLatestData();
    const indicators = indicatorService.calculateIndicators(data);

    res.json({
      price: data.currentPrice,
      indicators,
      candles: data.klines.slice(-100).map((k) => ({
        time: Math.floor(k.timestamp / 1000),
        open: k.open,
        high: k.high,
        low: k.low,
        close: k.close,
      })),
    });
  } catch (error) {
    logger.error('Failed to fetch market data:', error);
    res.status(500).json({ error: 'Failed to fetch market data' });
  }
});

app.get('/api/settings', (req, res) => {
  const settings = getConfig();
  const mask = (value) => {
    if (!value) return '';
    return `${value.slice(0, 4)}...${value.slice(-4)}`;
  };

  res.json({
    settings: {
      apiKey: mask(settings.BYBIT_API_KEY),
      apiSecret: mask(settings.BYBIT_API_SECRET),
    },
  });
});

app.post('/api/settings', (req, res) => {
  const { apiKey, apiSecret } = req.body;
  setConfig('BYBIT_API_KEY', apiKey);
  setConfig('BYBIT_API_SECRET', apiSecret);
  process.env.BYBIT_API_KEY = apiKey;
  process.env.BYBIT_API_SECRET = apiSecret;

  // Update executor in-memory values
  if (tradeExecutor) {
    tradeExecutor.apiKey = apiKey;
    tradeExecutor.apiSecret = apiSecret;
  }

  res.json({ success: true });
});

app.get('/api/orders', (req, res) => {
  res.json({ orders });
});

app.post('/api/orders/:id/cancel', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  if (order.status !== 'open') {
    return res.status(400).json({ error: 'Only open orders can be cancelled' });
  }

  order.status = 'cancelled';
  order.cancelledAt = Date.now();
  res.json({ success: true });
});

app.post('/api/execute', async (req, res) => {
  const { symbol, side, size, tp, sl } = req.body;

  try {
    const marketData = await marketDataService.getLatestData();
    const entryPrice = marketData.currentPrice;

    const order = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      time: Date.now(),
      symbol: symbol || 'BTCUSDT',
      side,
      size,
      entry: entryPrice,
      tp: tp || null,
      sl: sl || null,
      status: 'open',
    };

    orders.push(order);

    // Simulate execution fill after short delay
    setTimeout(() => {
      if (order.status !== 'open') return;
      order.status = 'filled';
      order.filledAt = Date.now();
      order.exit = entryPrice; // no PnL
      trades.push(order);
    }, 4000);

    res.json({ trade: order });
  } catch (error) {
    logger.error('Failed to execute trade:', error);
    res.status(500).json({ error: 'Failed to execute trade' });
  }
});

app.get('/api/trades', (req, res) => {
  res.json({ trades });
});

app.post('/api/backtest', async (req, res) => {
  try {
    const includeAI = Boolean(req.body?.includeAI);
    const metrics = await runBacktestOnce(includeAI);
    res.json({ metrics });
  } catch (error) {
    logger.error('Backtest failed:', error);
    res.status(500).json({ error: 'Backtest failed' });
  }
});

app.post('/api/generate-data', async (req, res) => {
  try {
    const generator = new SyntheticDataGenerator();
    const count = generator.generateHistoricalData();
    res.json({ success: true, count });
  } catch (error) {
    logger.error('Data generation failed:', error);
    res.status(500).json({ error: 'Data generation failed' });
  }
});

app.post('/api/trading/enable', (req, res) => {
  tradingEnabled = true;
  res.json({ enabled: true });
});

app.post('/api/trading/disable', (req, res) => {
  tradingEnabled = false;
  res.json({ enabled: false });
});

app.get('/api/performance', (req, res) => {
  // Return simple performance metrics based on executed trades
  const totalTrades = trades.length;
  const winningTrades = trades.filter((t) => (t.side === 'BUY' ? t.exit >= t.entry : t.exit <= t.entry)).length;
  const losingTrades = totalTrades - winningTrades;
  const totalPnL = trades.reduce((sum, t) => {
    const pnl = t.side === 'BUY' ? (t.exit - t.entry) * t.size : (t.entry - t.exit) * t.size;
    return sum + pnl;
  }, 0);

  res.json({
    performance: {
      totalTrades,
      winRate: totalTrades > 0 ? ((winningTrades / totalTrades) * 100).toFixed(2) : '0.00',
      profit: totalPnL.toFixed(2),
    },
  });
});

async function checkAndExecuteTrades() {
  try {
    if (!tradingEnabled) {
      logger.info('Trading paused; skipping checks.');
      return;
    }

    logger.info('Checking for trading opportunities...');

    const marketData = await marketDataService.getLatestData();
    const indicators = indicatorService.calculateIndicators(marketData);
    const signal = strategyService.evaluateSignal(indicators);

    if (!signal) {
      logger.info('No signal generated');
      return;
    }

    const aiPrediction = await aiClient.getPrediction(indicators);

    if (aiPrediction.confidence >= 0.75 && aiPrediction.direction === signal.direction) {
      const entryPrice = marketData.currentPrice;
      const stopLossPrice = signal.direction === 'BUY'
        ? entryPrice - indicators.atr * 1.5
        : entryPrice + indicators.atr * 1.5;

      const positionSize = riskManager.calculatePositionSize(entryPrice, stopLossPrice);
      if (positionSize <= 0) {
        logger.warn('Calculated position size invalid (<= 0)');
        return;
      }

      await tradeExecutor.executeTrade(signal.direction, positionSize, entryPrice, indicators.atr);
      logger.info(`Trade executed: ${signal.direction} with confidence ${aiPrediction.confidence}`);
    } else {
      logger.info('AI confirmation failed or confidence too low');
    }
  } catch (error) {
    logger.error('Error in trading loop:', error);
  }
}

cron.schedule('*/10 * * * *', checkAndExecuteTrades);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  logger.info(`Backend server running on port ${PORT}`);
});

