const axios = require('axios');
const crypto = require('crypto');
const { get: getConfig } = require('./configService');

class TradeExecutor {
  constructor() {
    this.baseUrl = 'https://api.bybit.com';
    this.apiKey = process.env.BYBIT_API_KEY || getConfig('BYBIT_API_KEY');
    this.apiSecret = process.env.BYBIT_API_SECRET || getConfig('BYBIT_API_SECRET');
    this.symbol = 'BTCUSDT';
    this.category = 'linear'; // Futures
    this.recvWindow = 5000;
  }

  generateSignature(timestamp, body) {
    const signatureString = `${timestamp}${this.apiKey}${this.recvWindow}${body}`;
    return crypto.createHmac('sha256', this.apiSecret).update(signatureString).digest('hex');
  }

  async executeTrade(direction, quantity, entryPrice, atr) {
    try {
      const timestamp = Date.now();
      const side = direction === 'BUY' ? 'Buy' : 'Sell';

      const slDistance = atr * 1.5;
      const tp1Distance = atr * 1;
      const tp2Distance = atr * 2;

      const stopLossPrice = direction === 'BUY' ? entryPrice - slDistance : entryPrice + slDistance;
      const takeProfitPrice = direction === 'BUY' ? entryPrice + tp2Distance : entryPrice - tp2Distance;

      const orderParams = {
        category: this.category,
        symbol: this.symbol,
        side,
        orderType: 'Market',
        qty: quantity.toString(),
        timeInForce: 'GoodTillCancel',
        stopLoss: stopLossPrice.toFixed(2),
        takeProfit: takeProfitPrice.toFixed(2),
      };

      const body = JSON.stringify(orderParams);
      const signature = this.generateSignature(timestamp, body);

      const response = await axios.post(`${this.baseUrl}/v5/order/create`, orderParams, {
        headers: {
          'X-BAPI-API-KEY': this.apiKey,
          'X-BAPI-SIGN': signature,
          'X-BAPI-TIMESTAMP': timestamp.toString(),
          'X-BAPI-RECV-WINDOW': this.recvWindow.toString(),
          'Content-Type': 'application/json',
        },
      });

      if (response.data.retCode !== 0) {
        throw new Error(`Order failed: ${response.data.retMsg}`);
      }

      global.logger.info(`Order placed: ${response.data.result.orderId}`);
      return response.data.result;
    } catch (error) {
      global.logger.error('Error executing trade:', error);
      throw error;
    }
  }
}

module.exports = { tradeExecutor: new TradeExecutor() };