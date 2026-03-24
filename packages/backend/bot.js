/**
 * Production Trading Bot Launcher
 * 
 * This file orchestrates the entire trading bot system:
 * - Node.js Express backend (API + WebSocket)
 * - Python FastAPI AI service
 * - Real-time Bybit integration
 * - Risk management & position tracking
 * 
 * Usage:
 *   npm run bot        # Start the trading bot
 *   npm run bot:dev   # Start with auto-reload
 * 
 * Make sure to set environment variables in .env before starting!
 */

require('dotenv').config();
const logger = require('./services/logger');
const TradingBot = require('./services/tradingBot');

// ========================
// Configuration
// ========================

const config = {
  symbol: process.env.TRADING_SYMBOL || 'BTCUSDT',
  interval: process.env.CANDLE_INTERVAL || '1',
  runInterval: parseInt(process.env.RUN_INTERVAL) || 10000,
  riskConfig: {
    maxPositionSize: parseFloat(process.env.MAX_POSITION_SIZE) || 0.5,
    maxRiskPerTrade: parseFloat(process.env.MAX_RISK_PER_TRADE) || 0.02,
    maxOpenPositions: parseInt(process.env.MAX_OPEN_POSITIONS) || 5,
    stopLossPercent: parseFloat(process.env.STOP_LOSS_PERCENT) || 0.02,
    takeProfitPercent: parseFloat(process.env.TAKE_PROFIT_PERCENT) || 0.05
  }
};

// ========================
// Validation
// ========================

function validateConfiguration() {
  const errors = [];

  // Check Bybit credentials
  if (!process.env.BYBIT_API_KEY || !process.env.BYBIT_API_SECRET) {
    errors.push('❌ Missing Bybit API credentials (BYBIT_API_KEY, BYBIT_API_SECRET)');
  }

  // Check AI service URL
  if (!process.env.AI_SERVICE_URL) {
    logger.warn('⚠️  AI_SERVICE_URL not set, will use local strategy');
  }

  if (errors.length > 0) {
    logger.error('\n🚨 Configuration Errors:\n');
    errors.forEach(error => logger.error(error));
    process.exit(1);
  }

  logger.info('✓ Configuration validated');
}

// ========================
// Bot Initialization
// ========================

async function initializeBot() {
  try {
    logger.info(`\n${'='.repeat(60)}`);
    logger.info('🤖 BTC TRADING BOT - Production Launch');
    logger.info(`${'='.repeat(60)}\n`);

    // Validate configuration
    validateConfiguration();

    // Create trading bot instance
    const bot = new TradingBot(config);

    // Initialize bot (fetch data, connect WebSocket)
    logger.info('📍 Initializing bot...');
    await bot.initialize();

    // Log configuration
    logger.info('\n⚙️  Configuration:');
    logger.info(`  Symbol: ${config.symbol}`);
    logger.info(`  Interval: ${config.interval}-minute candles`);
    logger.info(`  Run Interval: ${config.runInterval}ms`);
    logger.info(`  Risk: ${config.riskConfig.maxRiskPerTrade * 100}% per trade`);
    logger.info(`  Max Positions: ${config.riskConfig.maxOpenPositions}`);
    logger.info(`  SL: ${config.riskConfig.stopLossPercent * 100}% | TP: ${config.riskConfig.takeProfitPercent * 100}%\n`);

    // Start the bot
    bot.start();

    // ========================
    // Event Handlers
    // ========================

    // Graceful shutdown
    process.on('SIGTERM', async () => {
      logger.info('\n📍 SIGTERM received, shutting down gracefully...');
      bot.stop();
      process.exit(0);
    });

    process.on('SIGINT', async () => {
      logger.info('\n📍 SIGINT received, shutting down gracefully...');
      bot.stop();
      process.exit(0);
    });

    // Unhandled errors
    process.on('uncaughtException', (error) => {
      logger.error('🚨 Uncaught Exception:', error);
      bot.stop();
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('🚨 Unhandled Rejection:', reason);
      bot.stop();
      process.exit(1);
    });

    // ========================
    // Status Reporting
    // ========================

    // Log status every 60 seconds
    setInterval(() => {
      const status = bot.getStatus();
      logger.info(`\n📊 Bot Status:`);
      logger.info(`  Active: ${status.isRunning}`);
      logger.info(`  Balance: $${status.balance.toFixed(2)}`);
      logger.info(`  Open Positions: ${status.positions}`);
      logger.info(`  Total Trades: ${status.stats.totalTrades}`);
      logger.info(`  Winning Trades: ${status.stats.winningTrades}`);
      logger.info(`  Total P&L: $${status.stats.totalPnL.toFixed(2)}`);

      if (status.lastAnalysis) {
        logger.info(`  Last Signal: ${status.lastAnalysis.signal} (${status.lastAnalysis.confidence.toFixed(2)})`);
        logger.info(`  Price: $${status.lastAnalysis.price.toFixed(2)}`);
      }
      logger.info('');
    }, 60000);

    logger.info('✅ Trading bot is now running\n');
    logger.info('Press Ctrl+C to stop the bot\n');

    return bot;
  } catch (error) {
    logger.error('Failed to initialize bot:', error);
    process.exit(1);
  }
}

// ========================
// Start
// ========================

if (require.main === module) {
  initializeBot();
}

module.exports = { initializeBot, config };
