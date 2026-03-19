import { Router, Request, Response } from 'express';

export const strategyRouter = Router();

// Evaluate strategy
strategyRouter.post('/evaluate', async (req: Request, res: Response) => {
  try {
    const { marketData, indicators, riskParams } = req.body;

    // Strategy logic: Multi-layer confirmation
    const emaSignal = evaluateEMASignal(indicators);
    const rsiSignal = evaluateRSISignal(indicators);
    const macdSignal = evaluateMACDSignal(indicators);

    const signal = {
      direction: determineDirection(emaSignal, rsiSignal, macdSignal),
      confidence: calculateConfidence(emaSignal, rsiSignal, macdSignal),
      strength: 'MEDIUM',
    };

    logger.info('Strategy evaluation result:', signal);
    res.json(signal);
  } catch (error) {
    logger.error('Strategy evaluation error:', error);
    res.status(500).json({ error: 'Failed to evaluate strategy' });
  }
});

// Helper functions
function evaluateEMASignal(indicators: any) {
  const fast = indicators.ema9;
  const medium = indicators.ema21;
  const slow = indicators.ema50;

  if (fast > medium && medium > slow) return 'BUY';
  if (fast < medium && medium < slow) return 'SELL';
  return 'NEUTRAL';
}

function evaluateRSISignal(indicators: any) {
  const rsi = indicators.rsi;
  if (rsi < 30) return 'BUY';
  if (rsi > 70) return 'SELL';
  return 'NEUTRAL';
}

function evaluateMACDSignal(indicators: any) {
  if (indicators.macdLine > indicators.macdSignal) return 'BUY';
  if (indicators.macdLine < indicators.macdSignal) return 'SELL';
  return 'NEUTRAL';
}

function determineDirection(emaSignal: string, rsiSignal: string, macdSignal: string) {
  const signals = [emaSignal, rsiSignal, macdSignal].filter(s => s !== 'NEUTRAL');
  const buyCount = signals.filter(s => s === 'BUY').length;
  const sellCount = signals.filter(s => s === 'SELL').length;

  if (buyCount > sellCount) return 'BUY';
  if (sellCount > buyCount) return 'SELL';
  return 'HOLD';
}

function calculateConfidence(emaSignal: string, rsiSignal: string, macdSignal: string) {
  const signals = [emaSignal, rsiSignal, macdSignal];
  const buyCount = signals.filter(s => s === 'BUY').length;
  const totalSignals = signals.filter(s => s !== 'NEUTRAL').length;

  return totalSignals > 0 ? (Math.max(buyCount, signals.filter(s => s === 'SELL').length) / totalSignals) : 0;
}
