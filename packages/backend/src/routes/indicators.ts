import { Router, Request, Response } from 'express';

export const indicatorsRouter = Router();

// Calculate technical indicators
indicatorsRouter.post('/calculate', async (req: Request, res: Response) => {
  try {
    const { ohlcvData } = req.body;

    const indicators = {
      ema9: calculateEMA(ohlcvData, 9),
      ema21: calculateEMA(ohlcvData, 21),
      ema50: calculateEMA(ohlcvData, 50),
      ema200: calculateEMA(ohlcvData, 200),
      rsi: calculateRSI(ohlcvData, 14),
      macd: calculateMACD(ohlcvData),
      atr: calculateATR(ohlcvData, 14),
    };

    res.json(indicators);
  } catch (error) {
    logger.error('Indicator calculation error:', error);
    res.status(500).json({ error: 'Failed to calculate indicators' });
  }
});

// Helper functions for technical indicators
function calculateEMA(data: any[], period: number) {
  const multiplier = 2 / (period + 1);
  let ema = data.slice(0, period).reduce((sum, candle) => sum + candle.close, 0) / period;

  for (let i = period; i < data.length; i++) {
    ema = data[i].close * multiplier + ema * (1 - multiplier);
  }

  return ema;
}

function calculateRSI(data: any[], period: number) {
  let gains = 0,
    losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff > 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;

  for (let i = period + 1; i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff > 0) {
      avgGain = (avgGain * (period - 1) + diff) / period;
      avgLoss = (avgLoss * (period - 1)) / period;
    } else {
      avgGain = (avgGain * (period - 1)) / period;
      avgLoss = (avgLoss * (period - 1) - diff) / period;
    }
  }

  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function calculateMACD(data: any[]) {
  const ema12 = calculateEMA(data, 12);
  const ema26 = calculateEMA(data, 26);
  const macdLine = ema12 - ema26;
  const signal = calculateEMA(data, 9); // Simplified
  const histogram = macdLine - signal;

  return { macdLine, signal, histogram };
}

function calculateATR(data: any[], period: number) {
  let atr = 0;
  for (let i = 0; i < Math.min(period, data.length); i++) {
    const tr = Math.max(
      data[i].high - data[i].low,
      Math.abs(data[i].high - (i > 0 ? data[i - 1].close : data[i].open)),
      Math.abs(data[i].low - (i > 0 ? data[i - 1].close : data[i].open))
    );
    atr += tr;
  }
  return atr / period;
}
