import axios, { AxiosInstance } from 'axios';
import { logger } from '@/utils/logger';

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

      return response.data.result.list.map((candle: any) => ({
        symbol,
        timestamp: parseInt(candle[0]),
        open: parseFloat(candle[1]),
        high: parseFloat(candle[2]),
        low: parseFloat(candle[3]),
        close: parseFloat(candle[4]),
        volume: parseFloat(candle[5]),
      }));
    } catch (error) {
      logger.error('Failed to fetch klines:', error);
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

      const data = response.data.result.list[0];
      return {
        symbol,
        price: parseFloat(data.lastPrice),
        change: parseFloat(data.price24hPcnt) * 100,
        volume: parseFloat(data.volume24h),
      };
    } catch (error) {
      logger.error('Failed to fetch ticker:', error);
      throw error;
    }
  }
}

export const bybitService = new BybitMarketDataService();
