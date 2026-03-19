const fs = require('fs');
const path = require('path');

class SyntheticDataGenerator {
  constructor() {
    this.outputPath = path.join(__dirname, 'data', 'btc_usdt_ohlcv.csv');
  }

  // Generate realistic BTC price movements from 2017-2026
  generateHistoricalData() {
    console.log('Generating synthetic historical BTCUSDT data (2017-2026)...');

    const startDate = new Date('2017-01-01T00:00:00Z');
    const endDate = new Date('2026-03-18T00:00:00Z');
    const intervalMs = 5 * 60 * 1000; // 5 minutes

    let currentTime = startDate.getTime();
    let price = 1000; // Starting price around 2017 levels
    const data = [];

    // Market phases with realistic growth rates (annualized)
    const phases = [
      { start: '2017-01-01', end: '2017-12-31', drift: 2.0, volatility: 0.8 }, // Early adoption - high growth
      { start: '2018-01-01', end: '2018-12-31', drift: -0.7, volatility: 1.2 }, // Bear market - significant decline
      { start: '2019-01-01', end: '2019-12-31', drift: 0.8, volatility: 0.9 }, // Recovery - moderate growth
      { start: '2020-01-01', end: '2020-12-31', drift: 3.5, volatility: 1.5 }, // COVID bull run - explosive growth
      { start: '2021-01-01', end: '2021-12-31', drift: 2.8, volatility: 1.3 }, // Continued bull - strong growth
      { start: '2022-01-01', end: '2022-06-30', drift: -1.2, volatility: 1.1 }, // Correction - decline
      { start: '2022-07-01', end: '2022-12-31', drift: -2.0, volatility: 1.4 }, // Bear market - strong decline
      { start: '2023-01-01', end: '2023-12-31', drift: 1.5, volatility: 1.0 }, // Recovery - good growth
      { start: '2024-01-01', end: '2024-12-31', drift: 2.5, volatility: 1.2 }, // Bull run - strong growth
      { start: '2025-01-01', end: '2025-12-31', drift: 0.5, volatility: 0.8 }, // Consolidation - moderate growth
      { start: '2026-01-01', end: '2026-03-18', drift: 0.3, volatility: 0.7 }, // Current - stable
    ];

    let phaseIndex = 0;
    let currentPhase = phases[phaseIndex];

    // Convert annualized rates to per-interval rates
    const intervalsPerYear = (365.25 * 24 * 60 * 60) / (intervalMs / 1000); // ~105120 intervals per year

    while (currentTime <= endDate.getTime()) {
      // Check if we need to switch phases
      const currentDate = new Date(currentTime);
      const phaseEnd = new Date(currentPhase.end + 'T23:59:59Z');

      if (currentTime > phaseEnd.getTime() && phaseIndex < phases.length - 1) {
        phaseIndex++;
        currentPhase = phases[phaseIndex];
        console.log(`Switching to phase: ${currentPhase.start} - ${currentPhase.end}`);
      }

      // Generate price movement using Geometric Brownian Motion
      const dt = 1 / intervalsPerYear; // Time step as fraction of year
      const driftTerm = (currentPhase.drift - 0.5 * currentPhase.volatility * currentPhase.volatility) * dt;
      const diffusionTerm = currentPhase.volatility * Math.sqrt(dt) * (Math.random() * 2 - 1);

      const priceChange = price * (driftTerm + diffusionTerm);

      const open = price;
      const close = Math.max(1, open + priceChange);
      const range = currentPhase.volatility * Math.sqrt(dt) * price * 0.5;
      const high = Math.max(open, close) + Math.abs(range * Math.random());
      const low = Math.max(1, Math.min(open, close) - Math.abs(range * Math.random()));

      // Generate volume (higher during volatile periods)
      const baseVolume = 1000 + Math.random() * 5000;
      const volume = baseVolume * (1 + currentPhase.volatility);

      data.push({
        timestamp: currentTime,
        open: Math.max(0.01, open),
        high: Math.max(0.01, high),
        low: Math.max(0.01, low),
        close: Math.max(0.01, close),
        volume: volume,
      });

      price = close;
      currentTime += intervalMs;

      // Progress logging
      if (data.length % 10000 === 0) {
        console.log(`Generated ${data.length} candles... Price: $${price.toFixed(2)} (${currentDate.toISOString().split('T')[0]})`);
      }
    }

    console.log(`Generated ${data.length} total candles`);

    // Write to CSV
    const csvHeader = 'timestamp,open,high,low,close,volume\n';
    const csvData = data.map(row =>
      `${row.timestamp},${row.open.toFixed(2)},${row.high.toFixed(2)},${row.low.toFixed(2)},${row.close.toFixed(2)},${row.volume.toFixed(3)}`
    ).join('\n');

    const outputDir = path.dirname(this.outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    fs.writeFileSync(this.outputPath, csvHeader + csvData);
    console.log(`Synthetic historical data saved to: ${this.outputPath}`);

    return data.length;
  }
}

async function generateData() {
  const generator = new SyntheticDataGenerator();
  const count = generator.generateHistoricalData();
  console.log(`Successfully generated ${count} synthetic BTCUSDT candles.`);
}

if (require.main === module) {
  generateData().catch(console.error);
}

module.exports = { SyntheticDataGenerator };