// User types
export interface User {
  id: number;
  email: string;
  username: string;
  passwordHash: string;
  apiKey?: string;
  apiSecret?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Trading signal types
export interface TradingSignal {
  id: number;
  userId: number;
  symbol: string;
  direction: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  entryPrice: number;
  exitPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  status: 'PENDING' | 'ACTIVE' | 'CLOSED';
  pnl?: number;
  createdAt: Date;
  closedAt?: Date;
}

// Trade types
export interface Trade {
  id: number;
  signalId?: number;
  userId: number;
  symbol: string;
  tradeType: 'BUY' | 'SELL';
  quantity: number;
  entryPrice: number;
  exitPrice?: number;
  profit?: number;
  profitPercent?: number;
  status: 'OPEN' | 'CLOSED';
  createdAt: Date;
  closedAt?: Date;
}

// Market data types
export interface MarketData {
  symbol: string;
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Technical indicators
export interface TechnicalIndicators {
  ema9: number;
  ema21: number;
  ema50: number;
  ema200: number;
  rsi: number;
  macdLine: number;
  macdSignal: number;
  macdHistogram: number;
  atr: number;
  volumeChange: number;
  momentum: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

// Prediction types
export interface PredictionRequest extends TechnicalIndicators {
  close: number;
}

export interface PredictionResponse {
  direction: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  probability: {
    sell: number;
    hold: number;
    buy: number;
  };
  modelVersion: string;
}

// Strategy configuration
export interface StrategyConfig {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  maxPositionSize: number;
  stopLossPercent: number;
  takeProfitPercent: number;
  maxDrawdown: number;
  minConfidence: number;
}

// Pagination
export interface PaginationParams {
  page: number;
  limit: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export const TRADING_DIRECTIONS = ['BUY', 'SELL', 'HOLD'] as const;
export const SIGNAL_STATUS = ['PENDING', 'ACTIVE', 'CLOSED'] as const;
export const TRADE_STATUS = ['OPEN', 'CLOSED'] as const;
export const RISK_LEVELS = ['LOW', 'MEDIUM', 'HIGH'] as const;
