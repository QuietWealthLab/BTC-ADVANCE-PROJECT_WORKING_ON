/**
 * Trading Bot Engine
 * - Orchestrates strategy analysis
 * - Manages order execution
 * - Handles risk management
 * - Monitors positions
 */

const logger = require('./logger');
const bybitService = require('./bybitService');
const Strategy = require('./strategyService');
const RiskManager = require('./riskManager');
const WebSocketManager = require('./websocketManager');

class TradingBot {
  constructor(options = {}) {
    this.name = 'BTC Trading Bot';
    this.symbol = options.symbol || 'BTCUSDT';
    this.interval = options.interval || '1'; // 1-minute candles
    this.runInterval = options.runInterval || 10000; // Run strategy every 10 seconds
    
    // Services
    this.strategy = new Strategy();
    this.riskManager = new RiskManager(options.riskConfig);
    this.ws = new WebSocketManager();
    
    // State
    this.isRunning = false;
    this.balance = 0;
    this.candles = [];
    this.lastAnalysis = null;
    this.activePositions = [];
    this.tradeHistory = [];
    this.stats = {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      totalPnL: 0
    };

    // Timer
    this.botTimer = null;
  }

  /**
   * Initialize the bot
   */
  async initialize() {
    try {
      logger.info(`🤖 Initializing ${this.name}...`);

      // Fetch initial data
      this.balance = await this.fetchBalance();
      this.candles = await this.fetchCandles();
      
      // Connect WebSocket
      await this.ws.connect();
      this.setupWebSocketCallbacks();

      logger.info('✓ Bot initialized successfully');
      return true;
    } catch (error) {
      logger.error('Bot initialization failed:', error.message);
      throw error;
    }
  }

  /**
   * Fetch account balance
   */
  async fetchBalance() {
    try {
      const balance = await bybitService.getBalance();
      this.balance = balance.totalBalance;
      logger.info(`💰 Balance: $${balance.totalBalance.toFixed(2)}`);
      return balance.totalBalance;
    } catch (error) {
      logger.error('Failed to fetch balance:', error.message);
      return this.balance;
    }
  }

  /**
   * Fetch candlestick data
   */
  async fetchCandles() {
    try {
      const candles = await bybitService.getCandles(this.symbol, this.interval, 100);
      this.candles = candles;
      logger.info(`📊 Fetched ${candles.length} candles`);
      return candles;
    } catch (error) {
      logger.error('Failed to fetch candles:', error.message);
      return this.candles;
    }
  }

  /**
   * Fetch and update open positions
   */
  async fetchPositions() {
    try {
      const positions = await bybitService.getPositions();
      this.activePositions = positions;
      return positions;
    } catch (error) {
      logger.error('Failed to fetch positions:', error.message);
      return [];
    }
  }

  /**
   * Setup WebSocket event callbacks
   */
  setupWebSocketCallbacks() {
    // Price update callback
    this.ws.callbacks.onPrice = (priceData) => {
      logger.info(`📈 ${priceData.symbol}: $${priceData.price.toFixed(2)} (${priceData.change24h > 0 ? '+' : ''}${priceData.change24h.toFixed(2)}%)`);
    };

    // Kline update callback (1-minute candles)
    this.ws.callbacks.onKline = (klineData) => {
      if (klineData.isClosing) {
        // Update candles array
        if (this.candles.length > 0) {
          this.candles.pop(); // Remove the last (incomplete) candle
        }
        this.candles.push({
          time: klineData.time,
          open: klineData.open,
          high: klineData.high,
          low: klineData.low,
          close: klineData.close,
          volume: klineData.volume
        });

        // Keep only last 100 candles
        if (this.candles.length > 100) {
          this.candles.shift();
        }

        logger.info(`🕯️  Candle closed: O:${klineData.open} H:${klineData.high} L:${klineData.low} C:${klineData.close}`);
      }
    };

    // Subscribe to real-time data
    this.ws.subscribeToPrice(this.symbol, this.ws.callbacks.onPrice);
    this.ws.subscribeToKline(this.symbol, this.interval, this.ws.callbacks.onKline);
  }

  /**
   * Run strategy analysis
   */
  async analyzeMarket() {
    try {
      // Fetch latest candles
      await this.fetchCandles();
      
      // Generate trading signal
      const signal = await this.strategy.analyze(this.candles, true);
      this.lastAnalysis = signal;

      // Check existing positions for exit signals
      await this.checkExitSignals(signal);

      // Only process entry signals if confidence is high enough
      if (signal.signal !== 'HOLD' && signal.confidence > 0.7) {
        await this.processEntrySignal(signal);
      }

      return signal;
    } catch (error) {
      logger.error('Market analysis error:', error.message);
    }
  }

  /**
   * Check if existing positions should be closed
   */
  async checkExitSignals(signal) {
    try {
      const positions = await this.fetchPositions();

      for (const position of positions) {
        const exitSignal = this.riskManager.checkExitSignal(
          position,
          signal.price
        );

        if (exitSignal.shouldClose) {
          await this.closePosition(position.symbol, exitSignal.reason);
        }
      }
    } catch (error) {
      logger.error('Exit signal check error:', error.message);
    }
  }

  /**
   * Process entry signal and execute trade
   */
  async processEntrySignal(signal) {
    try {
      const { signal: action, price, confidence } = signal;

      if (action === 'HOLD') return;

      // Skip if we already have a position
      const positions = await this.fetchPositions();
      if (positions.length > 0) {
        logger.info('Already have an open position, skipping entry');
        return;
      }

      // Calculate position size and risk
      const levels = this.riskManager.calculateLevels(action, price);
      const positionCalc = this.riskManager.calculatePositionSize(
        this.balance,
        price,
        levels.stopLoss
      );

      // Validate position
      const validation = this.riskManager.validatePosition(
        this.balance,
        positions.length,
        positionCalc.positionSize,
        price
      );

      if (!validation.isValid) {
        logger.warn('Position validation failed:', validation.reasons);
        return;
      }

      // Execute trade
      const order = await bybitService.placeOrder(
        this.symbol,
        action,
        positionCalc.positionSize,
        {
          stopLoss: levels.stopLoss,
          takeProfit: levels.takeProfit
        }
      );

      // Record trade
      this.recordTrade({
        orderId: order.orderId,
        side: action,
        entryPrice: price,
        size: positionCalc.positionSize,
        stopLoss: levels.stopLoss,
        takeProfit: levels.takeProfit,
        confidence,
        timestamp: Date.now()
      });

      logger.info(`🎯 Trade executed: ${action} ${positionCalc.positionSize} ${this.symbol} @ $${price.toFixed(2)}`);
    } catch (error) {
      logger.error('Signal execution error:', error.message);
    }
  }

  /**
   * Close an open position
   */
  async closePosition(symbol, reason = 'MANUAL') {
    try {
      const result = await bybitService.closePosition(symbol);
      logger.info(`📍 Position closed: ${reason} (Order ID: ${result.orderId})`);
      return result;
    } catch (error) {
      logger.error('Close position error:', error.message);
    }
  }

  /**
   * Record trade in history
   */
  recordTrade(tradeData) {
    this.tradeHistory.push({
      ...tradeData,
      id: this.tradeHistory.length + 1
    });

    this.stats.totalTrades++;
    logger.info(`📊 Trade recorded: ${this.stats.totalTrades} total trades`);
  }

  /**
   * Start the trading bot
   */
  start() {
    if (this.isRunning) {
      logger.warn('Bot is already running');
      return;
    }

    this.isRunning = true;
    logger.info(`🚀 Starting ${this.name}...`);

    // Run strategy analysis periodically
    this.botTimer = setInterval(async () => {
      if (this.isRunning) {
        await this.analyzeMarket();
      }
    }, this.runInterval);

    logger.info(`✓ Bot started - Running analysis every ${this.runInterval}ms`);
  }

  /**
   * Stop the trading bot
   */
  stop() {
    if (!this.isRunning) {
      logger.warn('Bot is not running');
      return;
    }

    this.isRunning = false;
    clearInterval(this.botTimer);
    this.ws.disconnect();

    logger.info(`🛑 Bot stopped`);
  }

  /**
   * Get bot status
   */
  getStatus() {
    return {
      name: this.name,
      isRunning: this.isRunning,
      symbol: this.symbol,
      balance: this.balance,
      positions: this.activePositions.length,
      candles: this.candles.length,
      lastAnalysis: this.lastAnalysis,
      stats: this.stats
    };
  }

  /**
   * Get trade history
   */
  getTradeHistory() {
    return this.tradeHistory;
  }
}

module.exports = TradingBot;
