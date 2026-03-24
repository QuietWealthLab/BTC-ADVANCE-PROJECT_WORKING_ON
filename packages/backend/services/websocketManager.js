/**
 * WebSocket Service
 * - Real-time data streaming from Bybit
 * - Price updates
 * - Order book updates
 * - Position monitoring
 */

const WebSocket = require('ws');
const logger = require('./logger');

class WebSocketManager {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.url = 'wss://stream.bybit.com/v5/public/linear';
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
    this.subscriptions = [];
    this.lastPrice = {};
    this.callbacks = {
      onPrice: null,
      onKline: null,
      onOrderBook: null,
      onTicker: null
    };
  }

  /**
   * Connect to Bybit WebSocket
   */
  connect() {
    return new Promise((resolve, reject) => {
      try {
        logger.info(`🔌 Connecting to WebSocket: ${this.url}`);
        
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
          this.isConnected = true;
          this.reconnectAttempts = 0;
          logger.info('✓ WebSocket connected');
          resolve();
        });

        this.ws.on('message', (data) => {
          this.handleMessage(data);
        });

        this.ws.on('error', (error) => {
          logger.error('WebSocket error:', error.message);
          this.handleError(error);
        });

        this.ws.on('close', () => {
          this.isConnected = false;
          logger.warn('⚠ WebSocket disconnected');
          this.attemptReconnect();
        });

        // Timeout if not connected
        setTimeout(() => {
          if (!this.isConnected) {
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);
      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Handle incoming WebSocket messages
   * @param {string} data - Raw message data
   */
  handleMessage(data) {
    try {
      const message = JSON.parse(data);

      // Handle subscription confirmations
      if (message.success) {
        logger.info(`✓ WebSocket subscription confirmed`);
        return;
      }

      // Handle tick (price update)
      if (message.topic && message.topic.includes('tickers')) {
        const ticker = message.data;
        this.lastPrice[ticker.symbol] = {
          price: parseFloat(ticker.lastPrice),
          change24h: parseFloat(ticker.price24hPcnt),
          timestamp: parseInt(message.ts)
        };

        if (this.callbacks.onPrice) {
          this.callbacks.onPrice({
            symbol: ticker.symbol,
            price: parseFloat(ticker.lastPrice),
            change24h: parseFloat(ticker.price24hPcnt) * 100,
            timestamp: parseInt(message.ts)
          });
        }
      }

      // Handle kline (candlestick)
      if (message.topic && message.topic.includes('kline')) {
        const kline = message.data.kline[0];
        
        if (this.callbacks.onKline) {
          this.callbacks.onKline({
            symbol: message.data.symbol,
            time: parseInt(kline.start_time),
            open: parseFloat(kline.open),
            high: parseFloat(kline.high),
            low: parseFloat(kline.low),
            close: parseFloat(kline.close),
            volume: parseFloat(kline.volume),
            isClosing: kline.confirm === '1'
          });
        }
      }

      // Handle order book
      if (message.topic && message.topic.includes('orderbook')) {
        if (this.callbacks.onOrderBook) {
          this.callbacks.onOrderBook({
            symbol: message.data.s,
            bids: message.data.b,
            asks: message.data.a,
            timestamp: parseInt(message.ts)
          });
        }
      }
    } catch (error) {
      logger.error('WebSocket message handling error:', error.message);
    }
  }

  /**
   * Subscribe to ticker updates (price)
   * @param {string} symbol - Trading pair (e.g., BTCUSDT)
   * @param {Function} callback - Callback on price update
   */
  subscribeToPrice(symbol, callback) {
    if (!this.isConnected) {
      logger.error('WebSocket not connected');
      return;
    }

    const topic = `tickers.${symbol}`;
    const subscription = {
      op: 'subscribe',
      args: [topic]
    };

    this.ws.send(JSON.stringify(subscription));
    this.subscriptions.push(topic);
    this.callbacks.onPrice = callback;

    logger.info(`📈 Subscribed to ${symbol} price updates`);
  }

  /**
   * Subscribe to kline (candlestick) updates
   * @param {string} symbol - Trading pair
   * @param {string} interval - Interval (1, 3, 5, 15, 30, 60, 120, 240, 360, 720, D, W, M)
   * @param {Function} callback - Callback on kline update
   */
  subscribeToKline(symbol, interval = '1', callback) {
    if (!this.isConnected) {
      logger.error('WebSocket not connected');
      return;
    }

    const topic = `kline.${interval}.${symbol}`;
    const subscription = {
      op: 'subscribe',
      args: [topic]
    };

    this.ws.send(JSON.stringify(subscription));
    this.subscriptions.push(topic);
    this.callbacks.onKline = callback;

    logger.info(`📊 Subscribed to ${symbol} kline updates (${interval}m)`);
  }

  /**
   * Subscribe to order book updates
   * @param {string} symbol - Trading pair
   * @param {number} depth - Book depth (1, 20, 500)
   * @param {Function} callback - Callback on orderbook update
   */
  subscribeToOrderBook(symbol, depth = 20, callback) {
    if (!this.isConnected) {
      logger.error('WebSocket not connected');
      return;
    }

    const topic = `orderbook.${depth}.${symbol}`;
    const subscription = {
      op: 'subscribe',
      args: [topic]
    };

    this.ws.send(JSON.stringify(subscription));
    this.subscriptions.push(topic);
    this.callbacks.onOrderBook = callback;

    logger.info(`📦 Subscribed to ${symbol} order book (depth: ${depth})`);
  }

  /**
   * Unsubscribe from topic
   * @param {string} topic - Topic to unsubscribe
   */
  unsubscribe(topic) {
    if (!this.isConnected) return;

    const subscription = {
      op: 'unsubscribe',
      args: [topic]
    };

    this.ws.send(JSON.stringify(subscription));
    this.subscriptions = this.subscriptions.filter(t => t !== topic);

    logger.info(`Unsubscribed from ${topic}`);
  }

  /**
   * Unsubscribe from all topics
   */
  unsubscribeAll() {
    if (!this.isConnected) return;

    const subscription = {
      op: 'unsubscribe',
      args: this.subscriptions
    };

    if (this.subscriptions.length > 0) {
      this.ws.send(JSON.stringify(subscription));
    }

    this.subscriptions = [];
    logger.info('Unsubscribed from all topics');
  }

  /**
   * Handle connection errors
   * @param {Error} error - Error object
   */
  handleError(error) {
    logger.error('WebSocket error:', error.message);
  }

  /**
   * Attempt to reconnect
   */
  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * this.reconnectAttempts;
      logger.info(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

      setTimeout(() => {
        this.connect().catch(error => {
          logger.error('Reconnection failed:', error.message);
        });
      }, delay);
    } else {
      logger.error('Max reconnection attempts reached');
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect() {
    if (this.ws) {
      this.unsubscribeAll();
      this.ws.close();
      this.isConnected = false;
      logger.info('WebSocket disconnected');
    }
  }

  /**
   * Get latest price
   * @param {string} symbol - Trading pair
   * @returns {Object} - Latest price info
   */
  getLastPrice(symbol) {
    return this.lastPrice[symbol] || null;
  }

  /**
   * Check if WebSocket is connected
   * @returns {boolean}
   */
  isReady() {
    return this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN;
  }
}

module.exports = WebSocketManager;
