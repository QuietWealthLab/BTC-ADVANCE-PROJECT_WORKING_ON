const axios = require('axios');
const fs = require('fs');
const path = require('path');

class HistoricalDataFetcher {
  constructor() {
    this.baseUrl = 'https://api.bybit.com';
    this.symbol = 'BTCUSDT';
    this.interval = '5'; // 5 minutes
    this.outputPath = path.join(__dirname, 'data', 'btc_usdt_ohlcv.csv');
  }

  async fetchKlines(startTime, limit = 200) {
    try {
      const response = await axios.get(`${this.baseUrl}/v5/market/kline`, {
        params: {
          category: 'linear',
          symbol: this.symbol,
          interval: this.interval,
          start: startTime,
          limit: limit,
        },
      });

      if (response.data.retCode !== 0) {
        throw new Error(`Bybit API error: ${response.data.retMsg}`);
      }

      return response.data.result.list.map(k => ({
        timestamp: parseInt(k[0]),
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
      })).reverse(); // Bybit returns newest first
    } catch (error) {
      console.error('Error fetching klines:', error.message);
      return [];
    }
  }

  async fetchAllHistoricalData() {
    console.log('Fetching comprehensive historical BTCUSDT data from Bybit...');

    const startDate = new Date('2017-01-01T00:00:00Z').getTime();
    const endDate = Date.now();
    const intervalMs = 5 * 60 * 1000; // 5 minutes in ms
    const batchSize = 200;

    let currentTime = startDate;
    const allData = [];
    let requestCount = 0;

    while (currentTime < endDate) {
      const klines = await this.fetchKlines(currentTime, batchSize);
      requestCount++;

      if (klines.length === 0) {
        console.log(`No more data after ${new Date(currentTime).toISOString()}`);
        break;
      }

      allData.push(...klines);

      // Move to next batch (overlap by 1 to ensure continuity)
      currentTime = klines[klines.length - 1].timestamp + intervalMs;

      // Progress logging
      if (requestCount % 10 === 0) {
        console.log(`Fetched ${allData.length} candles so far... (${new Date(currentTime).toISOString()})`);
      }

      // Rate limiting (Bybit allows ~10 req/sec, but be conservative)
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    console.log(`Total candles fetched: ${allData.length}`);

    // Sort by timestamp and remove duplicates
    const uniqueData = allData
      .sort((a, b) => a.timestamp - b.timestamp)
      .filter((item, index, arr) => index === 0 || item.timestamp !== arr[index - 1].timestamp);

    console.log(`Unique candles after deduplication: ${uniqueData.length}`);

    // Write to CSV
    const csvHeader = 'timestamp,open,high,low,close,volume\n';
    const csvData = uniqueData.map(row =>
      `${row.timestamp},${row.open},${row.high},${row.low},${row.close},${row.volume}`
    ).join('\n');

    const outputDir = path.dirname(this.outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(this.outputPath, csvHeader + csvData);
    console.log(`Historical data saved to: ${this.outputPath}`);

    return uniqueData.length;
  }
}

async function fetchData() {
  const fetcher = new HistoricalDataFetcher();
  const count = await fetcher.fetchAllHistoricalData();
  console.log(`Successfully fetched ${count} historical BTCUSDT candles.`);
}

if (require.main === module) {
  fetchData().catch(console.error);
}

module.exports = { HistoricalDataFetcher };