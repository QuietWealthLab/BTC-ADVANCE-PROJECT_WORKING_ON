import { pgTable, serial, varchar, decimal, text, timestamp, boolean, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  username: varchar('username', { length: 255 }).unique().notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  apiKey: varchar('api_key', { length: 255 }).unique(),
  apiSecret: varchar('api_secret', { length: 255 }),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Trading signals table
export const tradingSignals = pgTable('trading_signals', {
  id: serial('id').primaryKey(),
  userId: serial('user_id').references(() => users.id),
  symbol: varchar('symbol', { length: 20 }).notNull(),
  direction: varchar('direction', { length: 10 }).notNull(), // BUY, SELL
  confidence: decimal('confidence', { precision: 5, scale: 4 }).notNull(),
  entryPrice: decimal('entry_price', { precision: 20, scale: 8 }).notNull(),
  exitPrice: decimal('exit_price', { precision: 20, scale: 8 }),
  stopLoss: decimal('stop_loss', { precision: 20, scale: 8 }),
  takeProfit: decimal('take_profit', { precision: 20, scale: 8 }),
  status: varchar('status', { length: 20 }).default('PENDING'), // PENDING, ACTIVE, CLOSED
  pnl: decimal('pnl', { precision: 20, scale: 8 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  closedAt: timestamp('closed_at'),
}, (table) => ({
  userIdIdx: index('trading_signals_user_id_idx').on(table.userId),
  statusIdx: index('trading_signals_status_idx').on(table.status),
  symbolIdx: index('trading_signals_symbol_idx').on(table.symbol),
}));

// Trading pairs table (market data)
export const tradingPairs = pgTable('trading_pairs', {
  id: serial('id').primaryKey(),
  symbol: varchar('symbol', { length: 20 }).unique().notNull(),
  open: decimal('open', { precision: 20, scale: 8 }).notNull(),
  high: decimal('high', { precision: 20, scale: 8 }).notNull(),
  low: decimal('low', { precision: 20, scale: 8 }).notNull(),
  close: decimal('close', { precision: 20, scale: 8 }).notNull(),
  volume: decimal('volume', { precision: 30, scale: 8 }).notNull(),
  timestamp: timestamp('timestamp').notNull(),
}, (table) => ({
  symbolIdx: index('trading_pairs_symbol_idx').on(table.symbol),
  timestampIdx: index('trading_pairs_timestamp_idx').on(table.timestamp),
}));

// Technical indicators table
export const indicators = pgTable('indicators', {
  id: serial('id').primaryKey(),
  pairId: serial('pair_id').references(() => tradingPairs.id),
  ema9: decimal('ema9', { precision: 20, scale: 8 }),
  ema21: decimal('ema21', { precision: 20, scale: 8 }),
  ema50: decimal('ema50', { precision: 20, scale: 8 }),
  ema200: decimal('ema200', { precision: 20, scale: 8 }),
  rsi: decimal('rsi', { precision: 5, scale: 2 }),
  macdLine: decimal('macd_line', { precision: 20, scale: 8 }),
  macdSignal: decimal('macd_signal', { precision: 20, scale: 8 }),
  macdHistogram: decimal('macd_histogram', { precision: 20, scale: 8 }),
  atr: decimal('atr', { precision: 20, scale: 8 }),
  volumeChange: decimal('volume_change', { precision: 5, scale: 2 }),
  momentum: decimal('momentum', { precision: 20, scale: 8 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  pairIdIdx: index('indicators_pair_id_idx').on(table.pairId),
}));

// Trade history table
export const trades = pgTable('trades', {
  id: serial('id').primaryKey(),
  signalId: serial('signal_id').references(() => tradingSignals.id),
  userId: serial('user_id').references(() => users.id),
  symbol: varchar('symbol', { length: 20 }).notNull(),
  tradeType: varchar('trade_type', { length: 10 }).notNull(), // BUY, SELL
  quantity: decimal('quantity', { precision: 20, scale: 8 }).notNull(),
  entryPrice: decimal('entry_price', { precision: 20, scale: 8 }).notNull(),
  exitPrice: decimal('exit_price', { precision: 20, scale: 8 }),
  profit: decimal('profit', { precision: 20, scale: 8 }),
  profitPercent: decimal('profit_percent', { precision: 5, scale: 2 }),
  status: varchar('status', { length: 20 }).default('OPEN'), // OPEN, CLOSED
  createdAt: timestamp('created_at').defaultNow().notNull(),
  closedAt: timestamp('closed_at'),
}, (table) => ({
  userIdIdx: index('trades_user_id_idx').on(table.userId),
  statusIdx: index('trades_status_idx').on(table.status),
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  signals: many(tradingSignals),
  trades: many(trades),
}));

export const tradingSignalsRelations = relations(tradingSignals, ({ one }) => ({
  user: one(users, { fields: [tradingSignals.userId], references: [users.id] }),
}));

export const tradesRelations = relations(trades, ({ one }) => ({
  user: one(users, { fields: [trades.userId], references: [users.id] }),
  signal: one(tradingSignals, { fields: [trades.signalId], references: [tradingSignals.id] }),
}));

export const tradingPairsRelations = relations(tradingPairs, ({ many }) => ({
  indicators: many(indicators),
}));

export const indicatorsRelations = relations(indicators, ({ one }) => ({
  pair: one(tradingPairs, { fields: [indicators.pairId], references: [tradingPairs.id] }),
}));
