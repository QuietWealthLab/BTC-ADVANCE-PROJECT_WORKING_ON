// @ts-nocheck
import axios, { AxiosInstance } from 'axios';
import { logger } from '../utils/logger';

interface MarketDataPoint {
  symbol: string;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export class BybitMarketDataService {
  private api: AxiosInstance;
  private baseUrl = 'https://api.bybit.com/v5';

  constructor() {
    this.api = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
    });
  }

  async getKlines(symbol: string, interval: string = '1h', limit: number = 100): Promise<MarketDataPoint[]> {
    try {
      const response = await this.api.get('/market/kline', {
        params: {
          category: 'spot',
          symbol,
          interval,
          limit,
        },
      });

      const list = response?.data?.result?.list ?? [];
      return list.map((candle: any) => ({
        symbol,
        timestamp: Number(candle[0]) || 0,
        open: Number(candle[1]) || 0,
        high: Number(candle[2]) || 0,
        low: Number(candle[3]) || 0,
        close: Number(candle[4]) || 0,
        volume: Number(candle[5]) || 0,
      }));
    } catch (error: any) {
      logger.error('Failed to fetch klines:', error?.message ?? error);
      throw error;
    }
  }

  async getTicker(symbol: string) {
    try {
      const response = await this.api.get('/market/tickers', {
        params: {
          category: 'spot',
          symbol,
        },
      });

      const data = response?.data?.result?.list?.[0];
      if (!data) {
        throw new Error('Ticker data not found');
      }

      return {
        symbol,
        price: Number(data.lastPrice) || 0,
        change: Number(data.price24hPcnt) ? Number(data.price24hPcnt) * 100 : 0,
        volume: Number(data.volume24h) || 0,
      };
    } catch (error: any) {
      logger.error('Failed to fetch ticker:', error?.message ?? error);
      throw error;
    }
  }
}

export const bybitService = new BybitMarketDataService();
