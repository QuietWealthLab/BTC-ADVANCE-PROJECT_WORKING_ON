import { Router, Request, Response } from 'express';
import { db } from '@/db';
import { tradingSignals } from '@/db/schema';

export const signalsRouter = Router();

// Get all signals
signalsRouter.get('/', async (req: Request, res: Response) => {
  try {
    const { userId, status, limit = 50 } = req.query;

    // Fetch signals from database
    // const signals = await db.query.tradingSignals.findMany({
    //   limit: parseInt(limit as string),
    //   orderBy: desc(tradingSignals.createdAt),
    // });

    const mockSignals = [
      {
        id: 1,
        symbol: 'BTCUSDT',
        direction: 'BUY',
        confidence: 0.85,
        entryPrice: 45000,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        symbol: 'ETHUSDT',
        direction: 'SELL',
        confidence: 0.72,
        entryPrice: 2500,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      },
    ];

    res.json(mockSignals);
  } catch (error) {
    logger.error('Get signals error:', error);
    res.status(500).json({ error: 'Failed to fetch signals' });
  }
});

// Create signal
signalsRouter.post('/', async (req: Request, res: Response) => {
  try {
    const { userId, symbol, direction, confidence, entryPrice, stopLoss, takeProfit } = req.body;

    const signal = {
      userId,
      symbol,
      direction,
      confidence: parseFloat(confidence),
      entryPrice: parseFloat(entryPrice),
      stopLoss: parseFloat(stopLoss),
      takeProfit: parseFloat(takeProfit),
      status: 'PENDING',
    };

    // Insert signal into database
    // const result = await db.insert(tradingSignals).values(signal);

    logger.info('Trading signal created:', signal);
    res.json({ success: true, signal });
  } catch (error) {
    logger.error('Create signal error:', error);
    res.status(500).json({ error: 'Failed to create signal' });
  }
});

// Get signal details
signalsRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Fetch signal from database
    // const signal = await db.query.tradingSignals.findFirst({
    //   where: eq(tradingSignals.id, parseInt(id)),
    // });

    res.json({ id: parseInt(id), symbol: 'BTCUSDT', direction: 'BUY' });
  } catch (error) {
    logger.error('Get signal error:', error);
    res.status(500).json({ error: 'Failed to fetch signal' });
  }
});
