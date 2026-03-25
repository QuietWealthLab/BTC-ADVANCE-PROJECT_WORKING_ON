/**
 * BTC Trading Backend Server - Production Ready
 * Features: Bybit V5 API, AI Integration, Risk Management, Auto Trading
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const logger = require('./services/logger');
const autoTradingService = require('./services/autoTradingService');

// Import routes
const marketRoutes = require('./routes/market');
const tradeRoutes = require('./routes/trade');

const app = express();
const PORT = process.env.BACKEND_PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', marketRoutes);
app.use('/api', tradeRoutes);

// Status endpoint
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    timestamp: Date.now(),
    version: '2.0.0',
    services: {
      bybit: !!(process.env.BYBIT_API_KEY && process.env.BYBIT_API_SECRET),
      ai: !!process.env.AI_SERVICE_URL,
      autoTrading: autoTradingService.getStatus()
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 BTC Advance Backend v2.0.0 running on http://localhost:${PORT}`);
  console.log(`📊 Bybit API: ${process.env.BYBIT_API_KEY ? 'Connected' : 'Not configured'}`);
  console.log(`🤖 AI Service: ${process.env.AI_SERVICE_URL || 'Not configured'}`);
  console.log(`📡 Endpoints: /api/status, /api/market, /api/order, /api/positions, /api/trades`);

  // Start auto trading if enabled
  if (process.env.AUTO_TRADING_ENABLED === 'true') {
    console.log('🔄 Starting auto trading service...');
    autoTradingService.start();
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  autoTradingService.stop();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  autoTradingService.stop();
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

module.exports = app;