# BTC Trading System - Turbo Repo v2.0

A production-ready, AI-powered Bitcoin trading system built with modern technologies: **Turbo Repo, Next.js, Express, TypeScript, Drizzle ORM, and Python**.

## 🏗️ Architecture

### Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Monorepo** | Turbo Repo v2.0 | Fast, optimized monorepo management |
| **Frontend** | Next.js 14 + TypeScript | Modern React dashboard with server components |
| **Backend** | Express.js + TypeScript | RESTful API with WebSocket support |
| **Database** | PostgreSQL + Drizzle ORM | Type-safe database layer with migrations |
| **AI Service** | Python FastAPI | ML predictions for trading signals |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **Package Manager** | npm workspaces | Monorepo dependency management |

## 📁 Project Structure

```
BTC ADVANCE PROJECT/
├── packages/
│   ├── backend/              # Express + TypeScript + Drizzle ORM
│   │   ├── src/
│   │   │   ├── index.ts      # Main server entry
│   │   │   ├── db/           # Database setup & migrations
│   │   │   ├── routes/       # API endpoints
│   │   │   ├── services/     # Business logic
│   │   │   ├── middleware/   # Auth, logging, etc.
│   │   │   └── utils/        # Helper functions
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── drizzle.config.ts # Drizzle ORM config
│   │   └── .eslintrc.cjs     # ESLint config
│   │
│   └── frontend/             # Next.js 14 + TypeScript
│       ├── src/
│       │   ├── app/          # App Router pages
│       │   ├── components/   # React components
│       │   └── styles/       # Global styles
│       ├── package.json
│       ├── tsconfig.json
│       ├── next.config.js
│       ├── tailwind.config.js
│       └── .eslintrc.cjs
│
├── ai-service/               # Python FastAPI
│   ├── app.py               # FastAPI server
│   ├── model.py             # ML model class
│   ├── train.py             # Training script
│   └── requirements.txt      # Python dependencies
│
├── package.json             # Root monorepo config
├── turbo.json               # Turbo pipeline config
├── .env.example             # Environment variables template
└── README.md                # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ (with npm 10+)
- **Python** 3.11+
- **PostgreSQL** 14+ (for database)
- **Git** for version control

### Installation

1. **Clone and navigate to the project:**
```bash
cd "BTC ADVANCE PROJECT"
```

2. **Install root dependencies:**
```bash
npm install
```

3. **Create environment file:**
```bash
cp .env.example .env.local
```

4. **Update `.env.local` with your configuration:**
```env
DATABASE_URL=postgresql://user:password@localhost:5432/btc_trading
AI_SERVICE_URL=http://localhost:8000
PORT=3001
NODE_ENV=development
```

5. **Setup Python AI service:**
```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

6. **Create PostgreSQL database:**
```bash
createdb btc_trading
```

## 🔧 Development

### Start All Services

```bash
npm run dev
```

This runs in parallel:
- **Backend**: http://localhost:3001
- **Frontend**: http://localhost:3000
- **AI Service**: http://localhost:8000

### Start Individual Services

```bash
# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend

# AI Service only (from ai-service directory)
cd ai-service
python -m uvicorn app:app --reload
```

### Database Management

```bash
# Run migrations
npm run db:migrate

# View database in Drizzle Studio
npm run db:studio
```

### Code Quality

```bash
# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

## 📦 API Documentation

### Backend Routes

#### Market Data
- `GET /api/market/latest` - Get latest market prices
- `GET /api/market/ohlcv/:symbol` - Get OHLCV data
- `POST /api/market/subscribe` - Subscribe to market updates

#### Trading
- `POST /api/trading/execute` - Execute a trade
- `GET /api/trading/open` - Get open trades
- `POST /api/trading/close/:id` - Close a trade

#### Trading Signals
- `GET /api/signals` - Get all signals
- `POST /api/signals` - Create new signal
- `GET /api/signals/:id` - Get signal details

#### Technical Indicators
- `POST /api/indicators/calculate` - Calculate indicators from OHLCV data

#### Users
- `POST /api/users/register` - Register user
- `POST /api/users/login` - User login
- `GET /api/users/profile/:id` - Get user profile
- `PUT /api/users/settings/:id` - Update settings

### AI Service Endpoints

#### Predictions
- `POST /predict` - Single prediction
- `POST /predict/batch` - Batch predictions
- `GET /health` - Health check
- `GET /model/info` - Model information

## 🗄️ Database Schema

### Users Table
- `id` (PK)
- `email` (unique)
- `username` (unique)
- `password_hash`
- `api_key`, `api_secret`
- `is_active`
- `created_at`, `updated_at`

### Trading Signals Table
- `id` (PK)
- `user_id` (FK)
- `symbol`
- `direction` (BUY/SELL/HOLD)
- `confidence` (0.0-1.0)
- `entry_price`, `exit_price`
- `stop_loss`, `take_profit`
- `status` (PENDING/ACTIVE/CLOSED)
- `pnl` (profit/loss)
- `created_at`, `closed_at`

### Trades Table
- `id` (PK)
- `signal_id` (FK)
- `user_id` (FK)
- `symbol`
- `trade_type` (BUY/SELL)
- `quantity`, `entry_price`, `exit_price`
- `profit`, `profit_percent`
- `status` (OPEN/CLOSED)
- `created_at`, `closed_at`

### Technical Indicators Table
- `id` (PK)
- `pair_id` (FK)
- EMA values (9, 21, 50, 200)
- RSI, MACD line/signal/histogram
- ATR, volume_change, momentum
- `created_at`

## 🤖 Machine Learning

### Training the Model

```bash
cd ai-service
python train.py
```

The trainer will:
1. Load historical OHLCV data from CSV
2. Calculate technical indicators (EMA, RSI, MACD, ATR)
3. Generate training labels (BUY/SELL/HOLD)
4. Train a Random Forest classifier
5. Save model to `model.pkl`

### Model Features

```python
[
    'ema9', 'ema21', 'ema50', 'ema200',  # Exponential Moving Averages
    'rsi',                                 # Relative Strength Index
    'macd_line', 'macd_signal', 'macd_histogram',  # MACD
    'atr',                                 # Average True Range
    'volume_change',                       # Volume percentage change
    'momentum',                            # Price momentum
    'close'                                # Close price
]
```

### Fallback Strategy

If the ML model isn't available, the system uses rule-based predictions:
- EMA crossovers (9, 21, 50 MA alignment)
- RSI levels (< 30 = oversold, > 70 = overbought)
- MACD signal line crossovers

## 🔐 Security

### Implemented
- JWT authentication for API endpoints
- Password hashing (bcrypt ready)
- API key management for trading
- Environment variable configuration
- CORS middleware
- Input validation (Zod ready)

### Recommended Additions
- Rate limiting
- Request signing for trading endpoints
- IP whitelisting
- 2FA for user accounts
- Encrypted API secrets storage

## 📊 Trading Features

### Multi-Layer Confirmation
- EMA trend analysis
- RSI momentum indicators
- MACD signal confirmation
- ATR volatility assessment

### Risk Management
- Stop-loss orders
- Take-profit targets
- Position sizing
- Risk level configuration

### Data Support
- Historical OHLCV data (CSV)
- Real-time WebSocket updates
- Bybit API integration ready
- Customizable timeframes

## 🚢 Production Deployment

### Build for Production

```bash
npm run build
```

### Environment Setup

Create `.env.production` with:
```env
NODE_ENV=production
DATABASE_URL=postgresql://...
AI_SERVICE_URL=https://ai-service.example.com
NEXT_PUBLIC_API_URL=https://api.example.com
```

### Start Production Services

```bash
npm run start:backend
npm run start:frontend
```

### Docker Deployment

Create `Dockerfile` for each service (coming soon).

## 📈 Performance Optimization

### Turbo Repo Benefits
- Incremental builds (only changed packages)
- Shared task caching
- Parallel execution
- Dependency graph optimization

### Caching
- Build artifacts cached
- Database query caching ready
- Frontend static generation
- API response caching

## 🧪 Testing

```bash
# Run all tests
npm run test

# Watch mode
npm run test -- --watch
```

## 📝 Scripting

```bash
# Backtest trading strategy
npm run backtest

# Generate synthetic training data
npm run generate-data

# Clean all builds
npm run clean
```

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check if port 3001 is available
# Clear cache and reinstall
npm run clean
npm install
```

### Database connection error
```bash
# Verify PostgreSQL is running
psql -U user -d btc_trading -c "SELECT 1"

# Check DATABASE_URL in .env.local
```

### AI service not responding
```bash
# Verify Python environment
which python3

# Check if uvicorn is installed
pip list | grep uvicorn

# Run manually to see errors
cd ai-service && python -m uvicorn app:app --reload
```

## 📚 Learning Resources

- [Turbo Repo Docs](https://turbo.build)
- [Next.js Docs](https://nextjs.org/docs)
- [Express.js Guide](https://expressjs.com)
- [Drizzle ORM](https://orm.drizzle.team)
- [FastAPI](https://fastapi.tiangolo.com)
- [Technical Analysis](https://www.investopedia.com/terms/t/technicalanalysis.asp)

## 📄 License

MIT License - Feel free to use this project for learning and trading!

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## ⬆️ Next Steps

- [ ] Add authentication with JWT
- [ ] Implement live trading with Bybit API
- [ ] Add WebSocket real-time updates
- [ ] Create comprehensive test suite
- [ ] Deploy to cloud (AWS/GCP/Azure)
- [ ] Add Docker Compose setup
- [ ] Enhance ML model with more features
- [ ] Add portfolio analytics dashboard
- [ ] Implement risk metrics and reporting

---

**Happy Trading! 🚀📈**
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