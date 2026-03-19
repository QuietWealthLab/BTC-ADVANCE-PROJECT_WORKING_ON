const { EMA, RSI, MACD, ATR } = require('technicalindicators');

class IndicatorService {
  calculateIndicators(marketData) {
    const closes = marketData.klines.map(k => k.close);
    const highs = marketData.klines.map(k => k.high);
    const lows = marketData.klines.map(k => k.low);
    const volumes = marketData.klines.map(k => k.volume);

    // EMAs
    const ema9 = EMA.calculate({ period: 9, values: closes });
    const ema21 = EMA.calculate({ period: 21, values: closes });
    const ema50 = EMA.calculate({ period: 50, values: closes });
    const ema200 = EMA.calculate({ period: 200, values: closes });

    // RSI
    const rsi = RSI.calculate({ period: 14, values: closes });

    // MACD
    const macdResult = MACD.calculate({
      fastPeriod: 12,
      slowPeriod: 26,
      signalPeriod: 9,
      values: closes,
      SimpleMAOscillator: false,
      SimpleMASignal: false,
    });

    // ATR
    const atr = ATR.calculate({ period: 14, high: highs, low: lows, close: closes });

    // Volume changes (simple diff)
    const volumeChanges = volumes.slice(1).map((v, i) => v - volumes[i]);

    // Price momentum (close - close prev)
    const momentum = closes.slice(1).map((c, i) => c - closes[i]);

    // Current values (latest)
    const current = {
      ema9: ema9[ema9.length - 1],
      ema21: ema21[ema21.length - 1],
      ema50: ema50[ema50.length - 1],
      ema200: ema200[ema200.length - 1],
      rsi: rsi[rsi.length - 1],
      macd: macdResult[macdResult.length - 1],
      atr: atr[atr.length - 1],
      volumeChange: volumeChanges[volumeChanges.length - 1],
      momentum: momentum[momentum.length - 1],
      close: closes[closes.length - 1],
    };

    return current;
  }
}

module.exports = { indicatorService: new IndicatorService() };