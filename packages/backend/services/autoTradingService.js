/**
 * Auto Trading Service
 * Implements automated trading loop with AI signals
 * Runs every 60 seconds to check for trading opportunities
 */

const bybitService = require('../services/bybitService');
const aiService = require('../services/aiService');
const RiskManager = require('../services/riskManager');
const riskManager = new RiskManager();
const logger = require('../services/logger');
class AutoTradingService {
  constructor() {
    this.isRunning = false;
    this.intervalId = null;
    this.intervalMs = 60000; // 60 seconds
    this.lastTradeTime = 0;
    this.tradeCooldownMs = 300000; // 5 minutes cooldown between trades
    this.tradeHistory = [];
  }

  /**
   * Start the auto trading loop
   */
  start() {
    if (this.isRunning) {
      logger.warn('Auto trading is already running');
      return;
    }

    this.isRunning = true;
    logger.info('🚀 Starting auto trading service...');

    // Run immediately, then every 60 seconds
    this.runTradingCycle();

    this.intervalId = setInterval(() => {
      if (this.isRunning) {
        this.runTradingCycle();
      }
    }, this.intervalMs);
  }

  /**
   * Stop the auto trading loop
   */
  stop() {
    if (!this.isRunning) {
      logger.warn('Auto trading is not running');
      return;
    }

    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    logger.info('🛑 Auto trading service stopped');
  }

  /**
   * Main trading cycle - runs every 60 seconds
   */
  async runTradingCycle() {
    try {
      logger.info('🔄 Running trading cycle...');

      // 1. Fetch market data
      const candles = await bybitService.getCandles('BTCUSDT', '1', 50);
      const closes = candles.map(c => c.close);
      const currentPrice = closes[closes.length - 1];

      // 2. Get AI signal
      const aiSignal = await aiService.getAISignal(closes);

      logger.info(`📊 Market: $${currentPrice.toFixed(2)} | AI: ${aiSignal.signal} (${(aiSignal.probability_up * 100).toFixed(1)}%)`);

      // 3. Check for trading opportunity
      if (aiSignal.signal === 'HOLD') {
        logger.info('🤚 AI signal is HOLD - no action');
        return;
      }

      // Check trade cooldown
      const timeSinceLastTrade = Date.now() - this.lastTradeTime;
      if (timeSinceLastTrade < this.tradeCooldownMs) {
        logger.info(`⏰ Trade cooldown active: ${Math.ceil((this.tradeCooldownMs - timeSinceLastTrade) / 1000)}s remaining`);
        return;
      }

      // Check for existing positions
      const positions = await bybitService.getPositions();
      if (positions.length > 0) {
        logger.info('📋 Existing position found - skipping entry');
        return;
      }

      // 4. Calculate risk and execute trade
      await this.executeTrade(aiSignal.signal, currentPrice);

    } catch (error) {
      logger.error('Trading cycle error:', error.message);
    }
  }

  /**
   * Execute a trade with risk management
   * @param {string} signal - BUY or SELL
   * @param {number} price - Current price
   */
  async executeTrade(signal, price) {
    try {
      // Get account balance
      let balance = 1000; // Fallback
      try {
        const balanceData = await bybitService.getBalance();
        balance = balanceData.totalBalance;
      } catch (error) {
        logger.warn('Could not fetch balance for risk calc:', error.message);
      }

      // Calculate risk parameters
      const riskParams = riskManager.calculatePositionSize(balance, price, price * 0.98); // 2% stop loss

      // Validate trade
      const validation = riskManager.validatePosition(balance, 0, riskParams.positionSize, price);
      if (!validation.isValid) {
        logger.warn('Trade rejected by risk management');
        return;
      }

      // Execute order
      const order = await bybitService.placeOrder('BTCUSDT', signal, riskParams.positionSize, {
        stopLoss: riskParams.stopLoss,
        takeProfit: riskParams.takeProfit
      });

      // Record trade
      this.recordTrade({
        orderId: order.orderId,
        signal,
        entryPrice: price,
        size: riskParams.positionSize,
        stopLoss: riskParams.stopLoss,
        takeProfit: riskParams.takeProfit,
        timestamp: Date.now(),
        aiConfidence: 0.5 // Would come from AI service
      });

      this.lastTradeTime = Date.now();

      logger.info(`🎯 Auto trade executed: ${signal} ${riskParams.positionSize} BTC @ $${price.toFixed(2)}`);

    } catch (error) {
      logger.error('Trade execution error:', error.message);
    }
  }

  /**
   * Record trade in history
   * @param {Object} tradeData - Trade information
   */
  recordTrade(tradeData) {
    this.tradeHistory.push({
      id: `trade_${Date.now()}`,
      ...tradeData
    });

    // Keep only last 100 trades
    if (this.tradeHistory.length > 100) {
      this.tradeHistory.shift();
    }
  }

  /**
   * Get service status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      intervalMs: this.intervalMs,
      lastTradeTime: this.lastTradeTime,
      tradeCount: this.tradeHistory.length,
      nextCycleIn: this.isRunning ? Math.max(0, this.intervalMs - (Date.now() % this.intervalMs)) : 0
    };
  }

  /**
   * Get trade history
   */
  getTradeHistory() {
    return this.tradeHistory;
  }
}

module.exports = new AutoTradingService();