import { Router, Request, Response } from 'express';
import axios from 'axios';

export const marketDataRouter = Router();

interface MarketDataResponse {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: string;
}

// Fetch latest market data
marketDataRouter.get('/latest', async (req: Request, res: Response) => {
  try {
    const { symbol = 'BTCUSDT' } = req.query;
    
    // Example: Fetch from Bybit API or your data source
    const mockData: MarketDataResponse = {
      symbol: symbol as string,
      price: 45000 + Math.random() * 2000,
      change: Math.random() * 1000,
      changePercent: (Math.random() - 0.5) * 5,
      volume: Math.floor(Math.random() * 1000000),
      timestamp: new Date().toISOString(),
    };

    res.json([mockData]);
  } catch (error) {
    logger.error('Market data fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch market data' });
  }
});

// Get OHLCV data
marketDataRouter.get('/ohlcv/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const { timeframe = '1h', limit = 100 } = req.query;

    // Fetch OHLCV data from your data source
    const ohlcvData = Array.from({ length: Number(limit) }, (_, i) => ({
      timestamp: new Date(Date.now() - (Number(limit) - i) * 3600000).toISOString(),
      open: 45000 + Math.random() * 2000,
      high: 46000 + Math.random() * 2000,
      low: 44000 + Math.random() * 2000,
      close: 45000 + Math.random() * 2000,
      volume: Math.floor(Math.random() * 1000000),
    }));

    res.json(ohlcvData);
  } catch (error) {
    logger.error('OHLCV fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch OHLCV data' });
  }
});

// Subscribe to real-time updates (via WebSocket)
marketDataRouter.post('/subscribe', (req: Request, res: Response) => {
  const { symbols } = req.body;
  logger.info(`Subscribed to market updates for: ${symbols.join(', ')}`);
  res.json({ status: 'subscribed', symbols });
});
