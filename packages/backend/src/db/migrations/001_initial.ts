import { sql } from 'drizzle-orm';
import { text } from 'drizzle-orm/pg-core';

export async function up(db: any) {
  // Users table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      username VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      api_key VARCHAR(255) UNIQUE,
      api_secret VARCHAR(255),
      is_active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Trading signals table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS trading_signals (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id),
      symbol VARCHAR(20) NOT NULL,
      direction VARCHAR(10) NOT NULL,
      confidence DECIMAL(5, 4) NOT NULL,
      entry_price DECIMAL(20, 8) NOT NULL,
      exit_price DECIMAL(20, 8),
      stop_loss DECIMAL(20, 8),
      take_profit DECIMAL(20, 8),
      status VARCHAR(20) DEFAULT 'PENDING',
      pnl DECIMAL(20, 8),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      closed_at TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_signals_user ON trading_signals(user_id);
    CREATE INDEX IF NOT EXISTS idx_signals_status ON trading_signals(status);
    CREATE INDEX IF NOT EXISTS idx_signals_symbol ON trading_signals(symbol);
  `);

  // Trading pairs table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS trading_pairs (
      id SERIAL PRIMARY KEY,
      symbol VARCHAR(20) UNIQUE NOT NULL,
      "open" DECIMAL(20, 8) NOT NULL,
      high DECIMAL(20, 8) NOT NULL,
      low DECIMAL(20, 8) NOT NULL,
      "close" DECIMAL(20, 8) NOT NULL,
      volume DECIMAL(30, 8) NOT NULL,
      timestamp TIMESTAMP NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_pairs_symbol ON trading_pairs(symbol);
    CREATE INDEX IF NOT EXISTS idx_pairs_timestamp ON trading_pairs(timestamp);
  `);

  // Technical indicators table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS indicators (
      id SERIAL PRIMARY KEY,
      pair_id INTEGER REFERENCES trading_pairs(id),
      ema9 DECIMAL(20, 8),
      ema21 DECIMAL(20, 8),
      ema50 DECIMAL(20, 8),
      ema200 DECIMAL(20, 8),
      rsi DECIMAL(5, 2),
      macd_line DECIMAL(20, 8),
      macd_signal DECIMAL(20, 8),
      macd_histogram DECIMAL(20, 8),
      atr DECIMAL(20, 8),
      volume_change DECIMAL(5, 2),
      momentum DECIMAL(20, 8),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_indicators_pair ON indicators(pair_id);
  `);

  // Trades table
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS trades (
      id SERIAL PRIMARY KEY,
      signal_id INTEGER REFERENCES trading_signals(id),
      user_id INTEGER REFERENCES users(id),
      symbol VARCHAR(20) NOT NULL,
      trade_type VARCHAR(10) NOT NULL,
      quantity DECIMAL(20, 8) NOT NULL,
      entry_price DECIMAL(20, 8) NOT NULL,
      exit_price DECIMAL(20, 8),
      profit DECIMAL(20, 8),
      profit_percent DECIMAL(5, 2),
      status VARCHAR(20) DEFAULT 'OPEN',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      closed_at TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_trades_user ON trades(user_id);
    CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
  `);
}

export async function down(db: any) {
  await db.execute(sql`DROP TABLE IF EXISTS trades`);
  await db.execute(sql`DROP TABLE IF EXISTS indicators`);
  await db.execute(sql`DROP TABLE IF EXISTS trading_pairs`);
  await db.execute(sql`DROP TABLE IF EXISTS trading_signals`);
  await db.execute(sql`DROP TABLE IF EXISTS users`);
}
