class StrategyService {
  evaluateSignal(indicators) {
    // Trend Filter
    let trendDirection = null;
    if (indicators.close > indicators.ema200) {
      trendDirection = 'BUY';
    } else if (indicators.close < indicators.ema200) {
      trendDirection = 'SELL';
    } else {
      return null; // No clear trend
    }

    // Entry Signal: EMA 9/21 crossover
    let entrySignal = null;
    if (indicators.ema9 > indicators.ema21) {
      entrySignal = 'BUY';
    } else if (indicators.ema9 < indicators.ema21) {
      entrySignal = 'SELL';
    }

    if (entrySignal !== trendDirection) {
      return null;
    }

    // Momentum Filter: RSI
    let rsiOk = false;
    if (trendDirection === 'BUY' && indicators.rsi >= 40 && indicators.rsi <= 65) {
      rsiOk = true;
    } else if (trendDirection === 'SELL' && indicators.rsi >= 35 && indicators.rsi <= 60) {
      rsiOk = true;
    }

    if (!rsiOk) {
      return null;
    }

    // MACD Confirmation
    let macdDirection = null;
    if (indicators.macd.MACD > indicators.macd.signal) {
      macdDirection = 'BUY';
    } else if (indicators.macd.MACD < indicators.macd.signal) {
      macdDirection = 'SELL';
    }

    if (macdDirection !== trendDirection) {
      return null;
    }

    // All conditions met
    return {
      direction: trendDirection,
      reason: 'All filters passed',
    };
  }
}

module.exports = { strategyService: new StrategyService() };