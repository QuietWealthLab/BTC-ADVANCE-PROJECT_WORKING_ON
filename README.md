# AI-Powered Bitcoin Trading System - Turborepo Monorepo

This is a production-grade AI-powered Bitcoin trading system with multi-layer confirmation, strict risk management, and Turborepo monorepo architecture.

## 📦 Project Structure

```
.
├── packages/
│   ├── backend/          # Express.js backend server (@btc-trading/backend)
│   └── frontend/         # Next.js React frontend dashboard (@btc-trading/frontend)
├── ai-service/           # Python FastAPI microservice
├── turbo.json            # Turborepo configuration
├── package.json          # Root monorepo configuration
└── README.md             # This file
```

## Architecture

- **Frontend**: Next.js React dashboard (packages/frontend)
- **Backend**: Node.js + Express (packages/backend)
  - Market data fetching from Bybit API
  - Technical indicator calculations
  - Trading strategy evaluation
  - Risk management
  - WebSocket support for real-time data
- **AI Service**: Python + FastAPI (ai-service)
  - ML model for directional predictions
  - Confidence scoring
- **Build Tool**: Turborepo for optimized builds and caching

## 🚀 Getting Started

### Prerequisites

- Node.js v16+ (with npm 8+)
- Python 3.11+
- Bybit API keys (optional, for live trading)

### Installation

```bash
# Navigate to project root
cd path/to/BTC\ ADVANCE\ PROJECT

# Install all dependencies (including all workspaces)
npm install

# Or use turbo directly
npx turbo install
```

### Development Mode

```bash
# Start all packages in parallel (frontend + backend)
npm run dev

# Or start them individually:
npm run dev:backend  # Only backend (http://localhost:3001)
npm run dev:frontend # Only frontend (http://localhost:3000)
```

### Production Build & Start

```bash
# Build all packages
npm run build

# Start backend server
npm run start:backend

# Start frontend (separate terminal)
npm run start:frontend
```

## 📋 Available Commands

### Root Level Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start all packages in dev mode (parallel) |
| `npm run dev:backend` | Start backend development server |
| `npm run dev:frontend` | Start frontend development server |
| `npm run start:backend` | Start backend (production mode) |
| `npm run start:frontend` | Start frontend (production mode) |
| `npm run build` | Build all packages |
| `npm run backtest` | Run backtesting analysis |
| `npm run generate-data` | Generate synthetic historical data |
| `npm run test` | Run tests in all packages |
| `npm run lint` | Lint all packages |
| `npm run clean` | Clean build artifacts and node_modules |

### Workspace-Specific Commands

```bash
# Backend only
npm run dev:backend
npm run start:backend
npm run backtest
npm run generate-data --filter=@btc-trading/backend

# Frontend only
npm run dev:frontend
npm run start:frontend
npm run build --filter=@btc-trading/frontend
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create `.env` file in `packages/backend/`:

```env
# Bybit API (optional for live trading)
BYBIT_API_KEY=your_api_key_here
BYBIT_API_SECRET=your_api_secret_here

# Server
PORT=3001
NODE_ENV=development
```

### 3. Setup AI Service (Optional)

```bash
cd ai-service
pip install -r requirements.txt
python train.py
```

## 🔌 Backend API (Port 3001)

### Market Data
- `GET /api/market` - Live market snapshot with indicators and candles
- `GET /api/status` - Check server status

### Trading
- `POST /api/execute` - Execute a trade order
- `GET /api/orders` - List all orders
- `POST /api/orders/:id/cancel` - Cancel an open order
- `GET /api/trades` - Get completed trades

### Settings
- `GET /api/settings` - Get saved settings
- `POST /api/settings` - Update API credentials

### Analysis
- `POST /api/backtest` - Run backtesting (optional: `{ "includeAI": true/false }`)
- `POST /api/generate-data` - Generate synthetic historical data

### Trading Control
- `POST /api/trading/enable` - Enable automated trading
- `POST /api/trading/disable` - Disable automated trading

### Performance
- `GET /api/performance` - Get P&L and trading metrics

## 🎨 Frontend (Port 3000)

Access at `http://localhost:3000`

### Pages
- **Dashboard** (`/dashboard`) - Main trading interface
  - Live market snapshot
  - Trade execution form
  - Order history
  - Performance metrics
- **Settings** (`/settings`) - Configure API credentials
- **Login** (`/login`) - Demo authentication

### Features
- Real-time price updates
- Interactive candlestick charts (Lightweight Charts)
- Technical indicators (RSI, EMA, MACD, ATR)
- Order management
- Performance tracking

## 💡 Trading Strategy

Multi-layer confirmation approach:

1. **Trend Filter** → EMA 200 (long-term direction)
2. **Entry Signal** → EMA 9/21 crossover
3. **Momentum Check** → RSI (40-65 for buys, 35-60 for sells)
4. **Confirmation** → MACD histogram agreement
5. **Optional** → AI model prediction (≥75% confidence)

### Risk Management
- **Position Size**: 1% risk per trade
- **Stop Loss**: ATR × 1.5
- **Take Profit**: ATR × 2

## 📊 Backtesting

Run backtests on historical data:

```bash
# Generate synthetic historical data (9+ years of BTC)
npm run generate-data

# Run backtest without AI
curl -X POST http://localhost:3001/api/backtest \
  -H "Content-Type: application/json" \
  -d '{"includeAI": false}'

# Run backtest with AI confirmation
curl -X POST http://localhost:3001/api/backtest \
  -H "Content-Type: application/json" \
  -d '{"includeAI": true}'
```

### Recent Backtest Results
- **Trades**: 56,514 (high frequency strategy)
- **Win Rate**: 42.95%
- **Max Drawdown**: 99.49%
- **Sharpe Ratio**: 0.14
- **Status**: Strategy needs refinement for profitability

## 🔧 Turborepo Benefits

- **Incremental Builds**: Only rebuild changed packages
- **Dependency Caching**: Smart caching of build outputs
- **Parallel Execution**: Run tasks across workspaces simultaneously
- **Dependency Graph**: Automatic dependency resolution
- **Remote Caching**: Optional cloud caching for CI/CD

## 📝 Workspaces

### @btc-trading/backend
**Location**: `packages/backend`

Key features:
- Express.js REST API
- Bybit API v5 integration
- Technical indicators library
- Multi-threaded strategy evaluation
- Risk management engine
- Order management

### @btc-trading/frontend
**Location**: `packages/frontend`

Key features:
- Next.js 14 with React 18
- Real-time WebSocket updates
- Lightweight Charts integration
- Responsive dashboard design
- Order execution UI
- Performance analytics

## 🔐 Security Notes

- **Never commit** `.env` files or API keys
- Use environment variables for sensitive data
- API credentials are masked in logs
- Demo mode works without API keys

## 🚀 Deployment

### Docker (Optional)

```bash
# Build production images
npm run build

# Run with Docker Compose
docker-compose up
```

### Manual Deployment

```bash
# Build
npm run build

# Start backend
npm run start:backend &

# Start frontend (separate shell)
npm run start:frontend
```

## 📚 Additional Resources

- **Bybit API Docs**: https://bybit-exchange.github.io/docs/linear
- **Technical Indicators**: https://www.npmjs.com/package/technicalindicators
- **Lightweight Charts**: https://tradingview.github.io/lightweight-charts/
- **Next.js Docs**: https://nextjs.org/docs

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 3001 is in use
lsof -i :3001

# Try different port
PORT=3002 npm run start:backend
```

### Frontend can't connect to backend
```bash
# Ensure backend is running on correct port
curl http://localhost:3001/api/status

# Check CORS settings in backend/server.js
```

### WebSocket connection failed
```bash
# Check WebSocket server is running
# Make sure backend is running with `npm run dev` or `npm run start`
```

## 📞 Support

- Check logs: `cd packages/backend && cat logs/combined.log`
- Debug mode: `DEBUG=* npm run dev:backend`
- Browser console: Check frontend logs (F12)

##  License

MIT

5. Start the services:

   ```bash
   # AI Service
   uvicorn app:app --reload --port 8000

   # Backend
   cd ../backend
   npm start

   # Frontend
   cd ../frontend
   npm run dev
   ```

## Features

- Multi-layer trading strategy (trend, entry, momentum, MACD, AI)
- Risk management (1% per trade, ATR-based SL/TP)
- AI prediction with confidence scoring
- Live dashboard
- Backtesting module
- Logging system

## Security

- Use strong API keys
- Never expose secrets in frontend
- Run on secure server

## Backtesting

The system includes a comprehensive backtesting module to evaluate strategy performance.

### Setup
1. Place historical BTCUSDT data in `backend/data/btc_usdt_ohlcv.csv` (see `backend/data/README.md` for format)
2. Train the AI model: `cd ai-service && python train.py`
3. Run backtest: `cd backend && npm run backtest`

### What it does
- Loads historical OHLCV data
- Simulates trades based on your strategy (technical + optional AI confirmation)
- Calculates comprehensive performance metrics:
  - Win rate
  - Total P/L
  - Max drawdown
  - Sharpe ratio
  - Profit factor
  - Average win/loss

### Output
Compares results with and without AI confirmation to measure AI impact.