# Production-Grade Bybit Trading Bot

A complete, production-ready Bitcoin trading bot with Node.js backend, Python AI engine, real-time WebSocket integration, and comprehensive risk management.

## Features

### ✅ Core Features
- **Real-time Bybit API Integration** - Live market data and order execution
- **WebSocket Streaming** - Real-time price updates and candlestick data
- **AI-powered Strategy** - RSI + EMA crossover with Python FastAPI predictions
- **Risk Management** - Position sizing, stop-loss, take-profit automation
- **Automated Trading** - Fully automated order execution based on signals
- **Comprehensive Logging** - Winston logs with file rotation
- **Health Monitoring** - Status checks and performance metrics

### 🔒 Security
- HMAC-SHA256 authentication for Bybit API
- Environment-based credential management (.env)
- No hardcoded sensitive data
- TLS/SSL ready for deployment

### 📊 Trading Features
- Multiple timeframes support
- Configurable position sizing
- Risk/reward ratio validation
- Automatic exit on SL/TP
- Trade history tracking
- Comprehensive PnL calculations

---

## Installation

### Prerequisites
- **Node.js** 16+ (for backend)
- **Python** 3.8+ (for AI service)
- **npm** or **yarn** (package manager)
- **Bybit Account** with API access

### Step 1: Clone Repository
```bash
cd packages/backend
```

### Step 2: Install Node Dependencies
```bash
npm install
```

### Step 3: Install Python Dependencies
```bash
cd ../../ai-service
pip install -r requirements.txt
cd ../backend
```

### Step 4: Configure Environment
```bash
# Copy example to .env
cp ../../.env.example .env

# Edit .env with your credentials
nano .env
```

**Required in .env:**
```
BYBIT_API_KEY=your_api_key
BYBIT_API_SECRET=your_api_secret
USE_TESTNET=false  # or true for testing
```

---

## Quick Start

### Terminal 1: Start Python AI Service
```bash
cd ai-service
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

Output:
```
INFO:     Application startup complete
Uvicorn running on http://0.0.0.0:8000
```

### Terminal 2: Start Node.js Backend Trading Bot
```bash
cd packages/backend
npm run bot
```

Output:
```
🤖 BTC TRADING BOT - Production Launch
============================================================

✓ Configuration validated
📍 Initializing bot...
✓ Bot initialized successfully

⚙️  Configuration:
  Symbol: BTCUSDT
  Interval: 1-minute candles
  Run Interval: 10000ms
  Risk: 2% per trade
  Max Positions: 5
  SL: 2% | TP: 5%

✅ Trading bot is now running
Press Ctrl+C to stop the bot
```

---

## API Endpoints

### Trading Endpoints

#### GET `/api/balance`
Get wallet balance
```bash
curl http://localhost:4000/api/balance
```

Response:
```json
{
  "success": true,
  "data": {
    "totalBalance": 10000.50,
    "availableBalance": 8500.25,
    "currency": "USDT"
  }
}
```

#### GET `/api/price`
Get latest BTCUSDT price
```bash
curl http://localhost:4000/api/price
```

Response:
```json
{
  "success": true,
  "data": {
    "symbol": "BTCUSDT",
    "price": 68425.50,
    "high24h": 69500,
    "low24h": 66200,
    "volume24h": 45234567890,
    "change24h": 2.5
  }
}
```

#### GET `/api/candles?symbol=BTCUSDT&interval=1&limit=100`
Get candlestick data
```bash
curl "http://localhost:4000/api/candles?symbol=BTCUSDT&interval=1&limit=100"
```

#### GET `/api/positions`
Get open positions
```bash
curl http://localhost:4000/api/positions
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "symbol": "BTCUSDT",
      "side": "LONG",
      "size": 0.25,
      "entryPrice": 67900,
      "markPrice": 68425,
      "pnl": 131.25,
      "pnlPercent": 0.193,
      "leverage": 1
    }
  ],
  "count": 1
}
```

#### POST `/api/order`
Place a market order
```bash
curl -X POST http://localhost:4000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "side": "Buy",
    "qty": 0.1,
    "symbol": "BTCUSDT",
    "stopLoss": 67900,
    "takeProfit": 70000
  }'
```

#### GET `/api/orders`
Get order history
```bash
curl "http://localhost:4000/api/orders?symbol=BTCUSDT&limit=50"
```

#### GET `/api/status`
Get bot health status
```bash
curl http://localhost:4000/api/status
```

---

## Python AI Service Endpoints

### POST `/predict`
Generate trading signal
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "price": 68000.50,
    "rsi": 35.2,
    "ema": 67500.00
  }'
```

Response:
```json
{
  "signal": "BUY",
  "confidence": 0.85,
  "reasoning": "RSI oversold + EMA bullish",
  "timestamp": "2024-03-24T10:30:45.123456"
}
```

### GET `/config`
Get strategy configuration
```bash
curl http://localhost:8000/config
```

### GET `/stats`
Get prediction statistics
```bash
curl http://localhost:8000/stats
```

### GET `/history`
Get signal history
```bash
curl "http://localhost:8000/history?limit=20"
```

---

## Configuration

### .env Parameters

#### Bybit API
```
BYBIT_API_KEY=your_api_key
BYBIT_API_SECRET=your_api_secret
USE_TESTNET=false  # true for testnet
```

#### Trading
```
TRADING_SYMBOL=BTCUSDT
RUN_INTERVAL=10000  # milliseconds
CANDLE_INTERVAL=1   # 1, 5, 15, 60, 240, D, W, M
```

#### Risk Management
```
MAX_POSITION_SIZE=0.5         # 50% of balance
MAX_RISK_PER_TRADE=0.02       # 2% per trade
MAX_OPEN_POSITIONS=5
STOP_LOSS_PERCENT=0.02        # 2%
TAKE_PROFIT_PERCENT=0.05      # 5%
```

#### Services
```
AI_SERVICE_URL=http://localhost:8000
LOG_LEVEL=info  # debug, info, warn, error
```

---

## Trading Strategy

### Indicators
- **EMA (9)** - Fast moving average
- **EMA (21)** - Slow moving average
- **RSI (14)** - Relative Strength Index

### Rules
| Signal | Condition | Confidence |
|--------|-----------|-----------|
| **BUY** | RSI < 30 (oversold) + EMA9 > EMA21 | 0.85 |
| **SELL** | RSI > 70 (overbought) + EMA9 < EMA21 | 0.85 |
| **BUY** | EMA9 crosses above EMA21 | 0.60 |
| **SELL** | EMA9 crosses below EMA21 | 0.60 |
| **HOLD** | No clear signal | 0.50 |

### Entry Conditions
- Confidence must be > 0.7 to execute trade
- Maximum 5 open positions
- Position size based on risk per trade and account balance

### Exit Conditions
- **Stop-Loss** - 2% below entry
- **Take-Profit** - 5% above entry
- **Manual Close** - Via API endpoint

---

## Risk Management

### Position Sizing
```
Position Size = (Risk Amount / Price Difference) × Buffer
Risk Amount = Account Balance × Max Risk Per Trade
Max Risk Per Trade = 2% default
```

### Validation
- Check max position size (50% of balance)
- Verify sufficient balance
- Enforce max open positions limit
- Calculate risk/reward ratio

### Stop-Loss & Take-Profit
- SL: 2% below entry (long) / above entry (short)
- TP: 5% above entry (long) / below entry (short)
- 1:1 minimum risk/reward ratio

---

## Logging

### Log Files
- `logs/combined.log` - All logs
- `logs/error.log` - Errors only
- Both with 5-file rotation, 10MB max per file

### Log Levels
```
DEBUG  - Detailed debugging information
INFO   - General informational messages
WARN   - Warning messages
ERROR  - Error messages
```

### Example Logs
```
2024-03-24 10:30:45 [INFO] ✓ Real Bybit candles: 100 candles
2024-03-24 10:30:46 [INFO] 📈 BTCUSDT: $68,425.50 (+2.50%)
2024-03-24 10:30:47 [INFO] Position Size Calc: Size=0.0250, SL=$67900.50, TP=$70000.00
2024-03-24 10:30:48 [INFO] ✓ Order placed: BUY 0.025 BTCUSDT @ $68425.50
```

---

## Deployment

### Docker Setup (Optional)

#### Backend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 4000
CMD ["node", "bot.js"]
```

#### AI Service Dockerfile
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]
```

#### Docker Compose
```yaml
version: '3.8'
services:
  backend:
    build: ./packages/backend
    ports:
      - "4000:4000"
    environment:
      - BYBIT_API_KEY=${BYBIT_API_KEY}
      - BYBIT_API_SECRET=${BYBIT_API_SECRET}

  ai:
    build: ./ai-service
    ports:
      - "8000:8000"
```

---

## Troubleshooting

### Error: "Missing API credentials"
```bash
# Solution: Check .env file
cat .env | grep BYBIT
# Ensure BYBIT_API_KEY and BYBIT_API_SECRET are set
```

### Error: "WebSocket connection timeout"
```bash
# Check Bybit API status
curl https://api.bybit.com/v5/market/tickers?category=linear&symbol=BTCUSDT

# Verify network connectivity
ping api.bybit.com
```

### Error: "AI service not responding"
```bash
# Check Python service is running
curl http://localhost:8000/health

# Restart if needed
# Terminal 2: Ctrl+C, then re-run
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### High Position Size
```bash
# Reduce risk parameters in .env
MAX_POSITION_SIZE=0.3      # Down from 0.5 (30%)
MAX_RISK_PER_TRADE=0.01    # Down from 0.02 (1%)
```

---

## File Structure

```
packages/backend/
├── bot.js                           # Main bot launcher
├── server.js                        # Express API server
├── package.json                     # Node dependencies
├── services/
│   ├── bybitService.js             # Bybit API client
│   ├── tradingBot.js               # Bot engine
│   ├── strategyService.js          # Trading strategy
│   ├── riskManager.js              # Risk calculations
│   ├── websocketManager.js         # WebSocket client
│   └── logger.js                   # Winston logger
└── routes/
    └── trading.js                  # Trading endpoints

ai-service/
├── app.py                          # FastAPI main
├── requirements.txt                # Python dependencies
└── ai_service.log                  # AI logs
```

---

## Best Practices

### Security
✅ Always use `.env` for credentials
✅ Rotate API keys regularly
✅ Use IP whitelist on exchange
✅ Never commit `.env` to git
✅ Use testnet for testing

### Risk Management
✅ Start with TESTNET=true
✅ Use small position sizes initially
✅ Monitor logs regularly
✅ Test strategy on historical data first
✅ Set conservative risk parameters

### Operations
✅ Keep logs for audit trail
✅ Monitor API rate limits
✅ Handle network interruptions gracefully
✅ Set up alerting/notifications
✅ Regular backups of trade data

---

## Performance Metrics

### Expected Numbers
- API Response Time: < 200ms
- WebSocket Latency: < 100ms
- Analysis Loop: 10-30 seconds
- Position Sizing: < 10ms
- Order Execution: < 500ms

### Optimization
- Caching candlestick data
- Batch API calls where possible
- Optimize indicator calculations
- Monitor memory usage

---

## Support & Contribution

### Issues
- Check logs: `tail -f logs/combined.log`
- Verify API connectivity
- Test endpoints individually
- Review configuration

### Contributing
Feel free to extend:
- Add more trading strategies
- Implement additional indicators
- Add notification systems (Telegram, Discord)
- Build backtesting module
- Create web dashboard

---

## License

This trading bot is for educational and personal use only. 

**⚠️ DISCLAIMER:** Cryptocurrency trading carries risk. This bot is provided as-is without warranties. Always test thoroughly before using with real funds. Past performance does not guarantee future results.

---

## Quick Reference

```bash
# Start backend
npm run bot

# Start backend (dev mode with reload)
npm run dev

# Start Python AI service
python -m uvicorn app:app --reload

# Stop
Ctrl+C

# Check logs
tail -f logs/combined.log
tail -f logs/error.log

# Test API
curl http://localhost:4000/api/status
curl http://localhost:8000/health
```

---

**Last Updated:** March 24, 2024
**Version:** 1.0.0
