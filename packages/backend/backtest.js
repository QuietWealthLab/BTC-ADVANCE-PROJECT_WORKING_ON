const fs = require('fs');
const path = require('path');
const { indicatorService } = require('./services/indicators');
const { strategyService } = require('./services/strategy');
const { riskManager } = require('./services/riskManager');
const { aiClient } = require('./services/aiClient');

class Backtester {
  constructor() {
    this.initialBalance = 10000;
    this.balance = this.initialBalance;
    this.trades = [];
    this.equityCurve = [];
    this.dailyReturns = [];
    this.currentDate = null;
  }

  loadHistoricalData() {
    let csvPath = path.join(__dirname, 'data', 'btc_usdt_ohlcv.csv');
    if (!fs.existsSync(csvPath)) {
      csvPath = path.join(__dirname, 'data', 'btc_usdt_ohlcv_sample.csv');
      if (!fs.existsSync(csvPath)) {
        throw new Error(`Historical data file not found. Please place btc_usdt_ohlcv.csv or btc_usdt_ohlcv_sample.csv in backend/data/`);
      }
      console.log('Using sample data for backtesting. For accurate results, provide full historical data.');
    }

    const csvData = fs.readFileSync(csvPath, 'utf8');
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());

    // Expected headers
    const expectedHeaders = ['timestamp', 'open', 'high', 'low', 'close', 'volume'];
    const headerMap = {};
    expectedHeaders.forEach((h, i) => {
      const idx = headers.indexOf(h);
      if (idx === -1) throw new Error(`Missing required column: ${h}`);
      headerMap[h] = idx;
    });

    const data = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      data.push({
        timestamp: parseInt(values[headerMap.timestamp]),
        open: parseFloat(values[headerMap.open]),
        high: parseFloat(values[headerMap.high]),
        low: parseFloat(values[headerMap.low]),
        close: parseFloat(values[headerMap.close]),
        volume: parseFloat(values[headerMap.volume]),
      });
    }

    return data.sort((a, b) => a.timestamp - b.timestamp);
  }

  async runBacktest(includeAI = false) {
    console.log('Loading historical data...');
    const historicalData = this.loadHistoricalData();
    console.log(`Loaded ${historicalData.length} data points`);

    let position = null; // { direction, entryPrice, quantity, stopLoss, takeProfit }
    let dailyStartBalance = this.balance;
    let lastDate = null;

    for (let i = 200; i < historicalData.length; i++) { // Start after enough data for indicators
      const currentCandle = historicalData[i];
      const dataSlice = historicalData.slice(i - 200, i + 1);
      const marketData = { klines: dataSlice, currentPrice: currentCandle.close };

      // Update daily returns
      const currentDate = new Date(currentCandle.timestamp).toDateString();
      if (lastDate && lastDate !== currentDate) {
        const dailyReturn = (this.balance - dailyStartBalance) / dailyStartBalance;
        this.dailyReturns.push(dailyReturn);
        dailyStartBalance = this.balance;
      }
      lastDate = currentDate;

      // Calculate indicators
      const indicators = indicatorService.calculateIndicators(marketData);

      // Check for exit conditions if in position
      if (position) {
        let exitPrice = null;
        let exitReason = '';

        if (position.direction === 'BUY') {
          if (currentCandle.low <= position.stopLoss) {
            exitPrice = position.stopLoss;
            exitReason = 'Stop Loss';
          } else if (currentCandle.high >= position.takeProfit) {
            exitPrice = position.takeProfit;
            exitReason = 'Take Profit';
          }
        } else { // SELL
          if (currentCandle.high >= position.stopLoss) {
            exitPrice = position.stopLoss;
            exitReason = 'Stop Loss';
          } else if (currentCandle.low <= position.takeProfit) {
            exitPrice = position.takeProfit;
            exitReason = 'Take Profit';
          }
        }

        if (exitPrice) {
          const pnl = position.direction === 'BUY'
            ? (exitPrice - position.entryPrice) * position.quantity
            : (position.entryPrice - exitPrice) * position.quantity;

          this.balance += pnl;
          this.equityCurve.push(this.balance);

          this.trades.push({
            entryTime: position.entryTime,
            exitTime: currentCandle.timestamp,
            direction: position.direction,
            entryPrice: position.entryPrice,
            exitPrice,
            quantity: position.quantity,
            pnl,
            exitReason,
          });

          position = null;
        }
      }

      // Check for entry signals if not in position
      if (!position) {
        const signal = strategyService.evaluateSignal(indicators);

        if (signal) {
          let aiConfirm = !includeAI; // If not using AI, confirm is true
          if (includeAI) {
            try {
              const aiPrediction = await aiClient.getPrediction(indicators);
              aiConfirm = aiPrediction.confidence >= 0.75 && aiPrediction.direction === signal.direction;
            } catch (error) {
              console.warn('AI prediction failed, skipping trade');
              aiConfirm = false;
            }
          }

          if (aiConfirm) {
            const entryPrice = currentCandle.close;
            const stopLossPrice = signal.direction === 'BUY'
              ? entryPrice - indicators.atr * 1.5
              : entryPrice + indicators.atr * 1.5;

            const quantity = riskManager.calculatePositionSize(entryPrice, stopLossPrice, this.balance);

            if (quantity > 0) {
              position = {
                direction: signal.direction,
                entryPrice,
                quantity,
                stopLoss: stopLossPrice,
                takeProfit: signal.direction === 'BUY'
                  ? entryPrice + indicators.atr * 2
                  : entryPrice - indicators.atr * 2,
                entryTime: currentCandle.timestamp,
              };
            }
          }
        }
      }
    }

    // Close any remaining position at the end
    if (position) {
      const exitPrice = historicalData[historicalData.length - 1].close;
      const pnl = position.direction === 'BUY'
        ? (exitPrice - position.entryPrice) * position.quantity
        : (position.entryPrice - exitPrice) * position.quantity;

      this.balance += pnl;
      this.equityCurve.push(this.balance);

      this.trades.push({
        entryTime: position.entryTime,
        exitTime: historicalData[historicalData.length - 1].timestamp,
        direction: position.direction,
        entryPrice: position.entryPrice,
        exitPrice,
        quantity: position.quantity,
        pnl,
        exitReason: 'End of Data',
      });
    }

    return this.calculateMetrics();
  }

  calculateMetrics() {
    const totalTrades = this.trades.length;
    const winningTrades = this.trades.filter(t => t.pnl > 0).length;
    const losingTrades = totalTrades - winningTrades;

    const winRate = totalTrades > 0 ? winningTrades / totalTrades : 0;
    const totalPnL = this.trades.reduce((sum, t) => sum + t.pnl, 0);
    const avgWin = winningTrades > 0 ? this.trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0) / winningTrades : 0;
    const avgLoss = losingTrades > 0 ? Math.abs(this.trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0)) / losingTrades : 0;
    const profitFactor = avgLoss > 0 ? (avgWin * winningTrades) / (avgLoss * losingTrades) : 0;

    // Max Drawdown
    let peak = this.initialBalance;
    let maxDrawdown = 0;
    for (const equity of this.equityCurve) {
      if (equity > peak) peak = equity;
      const drawdown = (peak - equity) / peak;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    }

    // Sharpe Ratio (assuming daily returns, risk-free rate = 0)
    const avgDailyReturn = this.dailyReturns.length > 0 ? this.dailyReturns.reduce((sum, r) => sum + r, 0) / this.dailyReturns.length : 0;
    const stdDailyReturn = this.dailyReturns.length > 1 ? Math.sqrt(this.dailyReturns.reduce((sum, r) => sum + Math.pow(r - avgDailyReturn, 2), 0) / (this.dailyReturns.length - 1)) : 0;
    const sharpeRatio = stdDailyReturn > 0 ? avgDailyReturn / stdDailyReturn * Math.sqrt(365) : 0; // Annualized

    return {
      totalTrades,
      winningTrades,
      losingTrades,
      winRate: (winRate * 100).toFixed(2) + '%',
      totalPnL: totalPnL.toFixed(2),
      avgWin: avgWin.toFixed(2),
      avgLoss: avgLoss.toFixed(2),
      profitFactor: profitFactor.toFixed(2),
      maxDrawdown: (maxDrawdown * 100).toFixed(2) + '%',
      sharpeRatio: sharpeRatio.toFixed(2),
      finalBalance: this.balance.toFixed(2),
      returnPercentage: (((this.balance - this.initialBalance) / this.initialBalance) * 100).toFixed(2) + '%',
    };
  }
}

async function runBacktestOnce(includeAI = false) {
  const backtester = new Backtester();
  return backtester.runBacktest(includeAI);
}

async function runBacktest() {
  try {
    console.log('Running backtest without AI...');
    const metricsNoAI = await runBacktestOnce(false);
    console.log('\n=== Backtest Results (Technical Strategy Only) ===');
    console.table(metricsNoAI);

    console.log('\nRunning backtest with AI confirmation...');
    const metricsWithAI = await runBacktestOnce(true);
    console.log('\n=== Backtest Results (With AI Confirmation) ===');
    console.table(metricsWithAI);
  } catch (error) {
    console.error('Backtest failed:', error.message);
  }
}

if (require.main === module) {
  runBacktest();
}

module.exports = { Backtester, runBacktest, runBacktestOnce };