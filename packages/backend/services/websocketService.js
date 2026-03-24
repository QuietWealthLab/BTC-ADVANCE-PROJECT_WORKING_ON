/**
 * WebSocket Service for Real-time Data
 * Connects to Bybit WebSocket and broadcasts updates to frontend
 */

const WebSocket = require('ws');
const logger = require('./logger');

class WebSocketService {
  constructor(server) {
    this.server = server;
    this.wss = null;
    this.bybitWs = null;
    this.clients = new Set();
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 1000; // Start with 1 second
  }

  /**
   * Initialize WebSocket server for frontend connections
   */
  init() {
    this.wss = new WebSocket.Server({ server: this.server });

    this.wss.on('connection', (ws) => {
      logger.info('Frontend WebSocket client connected');
      this.clients.add(ws);

      ws.on('message', (message) => {
        logger.info('Received message from frontend:', message.toString());
      });

      ws.on('close', () => {
        logger.info('Frontend WebSocket client disconnected');
        this.clients.delete(ws);
      });

      ws.on('error', (error) => {
        logger.error('Frontend WebSocket error:', error);
        this.clients.delete(ws);
      });

      // Send initial connection confirmation
      ws.send(JSON.stringify({
        type: 'connection',
        status: 'connected',
        timestamp: Date.now()
      }));
    });

    logger.info('WebSocket server initialized for frontend connections');
  }

  /**
   * Connect to Bybit WebSocket for real-time market data
   */
  connectBybit() {
    const BYBIT_WS_URL = 'wss://stream.bybit.com/v5/public/linear';

    try {
      this.bybitWs = new WebSocket(BYBIT_WS_URL);

      this.bybitWs.on('open', () => {
        logger.info('Connected to Bybit WebSocket');
        this.isConnected = true;
        this.reconnectAttempts = 0;

        // Subscribe to BTCUSDT ticker and kline data
        const subscriptionMessage = {
          op: 'subscribe',
          args: [
            'tickers.BTCUSDT',  // Real-time price updates
            'kline.1.BTCUSDT'   // 1-minute candlesticks
          ]
        };

        this.bybitWs.send(JSON.stringify(subscriptionMessage));
        logger.info('Subscribed to Bybit BTCUSDT data');
      });

      this.bybitWs.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());

          if (message.topic && message.data) {
            this.handleBybitMessage(message);
          }
        } catch (error) {
          logger.error('Error parsing Bybit message:', error);
        }
      });

      this.bybitWs.on('close', () => {
        logger.warn('Bybit WebSocket connection closed');
        this.isConnected = false;
        this.attemptReconnect();
      });

      this.bybitWs.on('error', (error) => {
        logger.error('Bybit WebSocket error:', error);
        this.isConnected = false;
      });

    } catch (error) {
      logger.error('Failed to connect to Bybit WebSocket:', error);
      this.attemptReconnect();
    }
  }

  /**
   * Handle incoming Bybit WebSocket messages
   */
  handleBybitMessage(message) {
    try {
      const { topic, data } = message;

      if (topic === 'tickers.BTCUSDT') {
        // Price update
        const priceData = {
          type: 'price_update',
          symbol: 'BTCUSDT',
          price: parseFloat(data.lastPrice),
          change: parseFloat(data.price24hPcnt) * 100,
          volume: parseFloat(data.turnover24h),
          timestamp: Date.now()
        };

        this.broadcastToClients(priceData);

      } else if (topic === 'kline.1.BTCUSDT') {
        // Candlestick update
        const candleData = {
          type: 'candle_update',
          symbol: 'BTCUSDT',
          candle: {
            time: Math.floor(parseInt(data[0]) / 1000),
            open: parseFloat(data[1]),
            high: parseFloat(data[2]),
            low: parseFloat(data[3]),
            close: parseFloat(data[4])
          },
          timestamp: Date.now()
        };

        this.broadcastToClients(candleData);
      }

    } catch (error) {
      logger.error('Error handling Bybit message:', error);
    }
  }

  /**
   * Broadcast message to all connected frontend clients
   */
  broadcastToClients(data) {
    const message = JSON.stringify(data);

    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(message);
        } catch (error) {
          logger.error('Error sending to client:', error);
          this.clients.delete(client);
        }
      }
    });
  }

  /**
   * Attempt to reconnect to Bybit WebSocket
   */
  attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.error('Max reconnection attempts reached for Bybit WebSocket');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1); // Exponential backoff

    logger.info(`Attempting to reconnect to Bybit WebSocket in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      this.connectBybit();
    }, delay);
  }

  /**
   * Send custom message to all clients
   */
  sendToClients(type, data) {
    const message = {
      type,
      data,
      timestamp: Date.now()
    };

    this.broadcastToClients(message);
  }

  /**
   * Get connection status
   */
  getStatus() {
    return {
      frontendClients: this.clients.size,
      bybitConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts
    };
  }

  /**
   * Gracefully shutdown WebSocket connections
   */
  shutdown() {
    logger.info('Shutting down WebSocket service...');

    // Close Bybit connection
    if (this.bybitWs) {
      this.bybitWs.close();
    }

    // Close all client connections
    this.clients.forEach(client => {
      client.close();
    });

    // Close WebSocket server
    if (this.wss) {
      this.wss.close();
    }

    logger.info('WebSocket service shutdown complete');
  }
}

module.exports = WebSocketService;