const axios = require('axios');

class MarketDataService {
  constructor() {
    this.baseUrl = 'https://api.bybit.com';
    this.symbol = 'BTCUSDT';
  }

  async getLatestData() {
    try {
      // Get latest klines (candles)
      const response = await axios.get(`${this.baseUrl}/v5/market/kline`, {
        params: {
          category: 'linear',
          symbol: this.symbol,
          interval: '5', // 5 minute candles
          limit: 200, // Last 200 candles for indicators
        },
      });

      if (response.data.retCode !== 0) {
        throw new Error(`Bybit API error: ${response.data.retMsg}`);
      }

      const klines = response.data.result.list.map(k => ({
        timestamp: parseInt(k[0]),
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
      })).reverse(); // Bybit returns newest first, reverse to oldest first

      // Get current price
      const tickerResponse = await axios.get(`${this.baseUrl}/v5/market/tickers`, {
        params: {
          category: 'linear',
          symbol: this.symbol,
        },
      });

      const currentPrice = parseFloat(tickerResponse.data.result.list[0].lastPrice);

      return {
        klines,
        currentPrice,
      };
    } catch (error) {
      global.logger.error('Error fetching market data:', error);
      throw error;
    }
  }
}

module.exports = { marketDataService: new MarketDataService() };