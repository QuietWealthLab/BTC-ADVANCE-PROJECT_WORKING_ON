# Quick Reference - BTC Trading Bot

**TL;DR: Quick command reference for developers**

---

## 🚀 Start Everything (5 minutes)

### Step 1: Setup (one-time)
```bash
# Copy environment config
cp .env.example .env

# Edit with your API keys
nano .env

# Install Node dependencies  
cd packages/backend
npm install

# Install Python dependencies
cd ../../ai-service
pip install -r requirements.txt
```

### Step 2: Run 3 Services

**Terminal 1 - Python AI:**
```bash
cd ai-service
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Node Backend:**
```bash
cd packages/backend
npm run bot
```

**Terminal 3 - Monitor:**
```bash
cd packages/backend
tail -f logs/combined.log
```

---

## 🧪 Quick Tests

### Health Checks
```bash
# Backend health
curl http://localhost:4000/api/status

# AI service health
curl http://localhost:8000/health
```

### Get Data
```bash
# Balance
curl http://localhost:4000/api/balance

# Price
curl http://localhost:4000/api/price

# Open positions
curl http://localhost:4000/api/positions

# Candles (100 x 1-min)
curl http://localhost:4000/api/candles
```

### Place Order
```bash
# Buy 0.1 BTC
curl -X POST http://localhost:4000/api/order \
  -H "Content-Type: application/json" \
  -d '{"side": "Buy", "qty": 0.1}'

# With stop-loss and take-profit
curl -X POST http://localhost:4000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "side": "Buy",
    "qty": 0.1,
    "stopLoss": 67000,
    "takeProfit": 70000
  }'
```

### AI Prediction
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{"price": 68000, "rsi": 35, "ema": 67500}'
```

---

## 📝 Key Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/status` | Bot health |
| GET | `/api/balance` | Account balance |
| GET | `/api/price` | BTC price |
| GET | `/api/candles` | Candlestick data |
| GET | `/api/positions` | Open positions |
| GET | `/api/orders` | Order history |
| POST | `/api/order` | Place order |
| POST | `/api/order/cancel` | Cancel order |
| POST | `/api/position/close` | Close position |

---

## ⚙️ Configuration (.env)

### Critical
```
BYBIT_API_KEY=your_key
BYBIT_API_SECRET=your_secret
USE_TESTNET=false  # true for testing
```

### Trading
```
TRADING_SYMBOL=BTCUSDT
RUN_INTERVAL=10000          # milliseconds
MAX_POSITION_SIZE=0.5       # 50%
MAX_RISK_PER_TRADE=0.02     # 2%
STOP_LOSS_PERCENT=0.02      # 2%
TAKE_PROFIT_PERCENT=0.05    # 5%
```

### Services
```
AI_SERVICE_URL=http://localhost:8000
LOG_LEVEL=info
```

---

## 📊 Strategy in 30 Seconds

| Condition | Action | Confidence |
|-----------|--------|-----------|
| RSI < 30 + EMA bullish | BUY | 0.85 |
| RSI > 70 + EMA bearish | SELL | 0.85 |
| EMA9 > EMA21 | BUY | 0.60 |
| EMA9 < EMA21 | SELL | 0.60 |
| No signal | HOLD | 0.50 |

**Execute if confidence > 0.7**

---

## 🔍 Monitoring

### Live Logs
```bash
# All logs
tail -f packages/backend/logs/combined.log

# Errors only
tail -f packages/backend/logs/error.log

# Find BUY signals
grep "BUY" packages/backend/logs/combined.log

# Find errors
grep "ERROR" packages/backend/logs/combined.log
```

### Check Status Every 60s
```bash
while true; do
  echo "=== $(date) ==="
  curl -s http://localhost:4000/api/status | jq
  sleep 60
done
```

---

## 🧩 File Structure

```
backend/
├── bot.js                    # Main launcher
├── server.js                 # Express server
├── services/
│   ├── bybitService.js      # API client
│   ├── tradingBot.js        # Bot engine
│   ├── strategyService.js   # Strategy
│   ├── riskManager.js       # Risk calc
│   ├── websocketManager.js  # WebSocket
│   └── logger.js            # Logging

ai-service/
├── app.py                    # FastAPI

Docs/
├── PRODUCTION_BOT_GUIDE.md
├── TESTING_GUIDE.md
└── IMPLEMENTATION_SUMMARY.md
```

---

## 🐛 Troubleshooting

### "Cannot find module 'ws'"
```bash
cd packages/backend
npm install ws
```

### "API key not found"
```bash
# Check .env file
cat .env | grep BYBIT

# Must have keys
BYBIT_API_KEY=your_key_here
BYBIT_API_SECRET=your_secret_here
```

### "Python service not responding"
```bash
# Check it's running
ps aux | grep uvicorn

# Restart it
cd ai-service
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### "Orders not executing"
```bash
# Check balance first
curl http://localhost:4000/api/balance

# Check logs for errors
tail -f packages/backend/logs/error.log

# Verify API credentials on Bybit website
```

---

## 🎯 Common Tasks

### Deploy to Production
```bash
# 1. Use mainnet API keys in .env
BYBIT_API_KEY=prod_key
BYBIT_API_SECRET=prod_secret
USE_TESTNET=false

# 2. Use PM2 for process management
npm install -g pm2
pm2 start packages/backend/bot.js --name "trading-bot"
pm2 save
pm2 startup

# 3. Monitor with PM2
pm2 monit
pm2 logs trading-bot
```

### Change Risk Settings
```env
# Conservative (safe)
MAX_POSITION_SIZE=0.1       # 10%
MAX_RISK_PER_TRADE=0.01     # 1%
STOP_LOSS_PERCENT=0.03      # 3%
TAKE_PROFIT_PERCENT=0.10    # 10%

# Aggressive (risky)
MAX_POSITION_SIZE=0.8       # 80%
MAX_RISK_PER_TRADE=0.05     # 5%
STOP_LOSS_PERCENT=0.01      # 1%
TAKE_PROFIT_PERCENT=0.03    # 3%
```

### Test on Testnet First!
```env
USE_TESTNET=true
# Get testnet API keys from: 
# https://testnet.bybit.com/app/user/api-management
```

### Run Automated Tests
```bash
# Node.js test client
node trading-client.js

# Python test client
python trading_client.py
```

---

## 📈 Expected Performance

| Metric | Value |
|--------|-------|
| API Response | 100-200ms |
| WebSocket Latency | 50-100ms |
| Strategy Loop | 10-30s |
| Order Execution | 200-500ms |
| Memory Usage | 100-150MB |
| Log Size/Day | 10MB |

---

## 🔐 Security Checklist

- ✅ API keys in `.env` (never in code)
- ✅ Never commit `.env` to git
- ✅ Use testnet first
- ✅ HTTPS for production
- ✅ Strong password for Bybit account
- ✅ Enable IP whitelist on Bybit
- ✅ Rotate keys regularly
- ✅ Monitor logs for errors
- ✅ Set withdrawal whitelist on exchange
- ✅ 2FA on Bybit account

---

## 📞 Getting Help

### For Bot Issues
```bash
# Check logs
tail -n 200 packages/backend/logs/error.log

# Test connectivity
curl https://api.bybit.com/v5/market/tickers?category=linear&symbol=BTCUSDT

# Check Python service
curl http://localhost:8000/health
```

### For Trading Issues
```bash
# Verify balance
curl http://localhost:4000/api/balance

# Check positions
curl http://localhost:4000/api/positions

# Verify API keys
# Go to: https://www.bybit.com/app/user/api-management
```

### For Development
- See `PRODUCTION_BOT_GUIDE.md` for detailed setup
- See `TESTING_GUIDE.md` for API examples
- See `IMPLEMENTATION_SUMMARY.md` for architecture

---

## 🎓 Code Examples

### Quick Node.js Test
```javascript
const axios = require('axios');

async function testBot() {
  try {
    const balance = await axios.get('http://localhost:4000/api/balance');
    console.log('Balance:', balance.data.data.totalBalance);
    
    const price = await axios.get('http://localhost:4000/api/price');
    console.log('BTC Price:', price.data.data.price);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testBot();
```

### Quick Python Test
```python
import requests

balance = requests.get('http://localhost:4000/api/balance').json()
print(f"Balance: {balance['data']['totalBalance']}")

price = requests.get('http://localhost:4000/api/price').json()
print(f"BTC Price: {price['data']['price']}")
```

---

## 🚦 Status Lights

```bash
# All green - bot ready
✅ curl http://localhost:4000/api/status
✅ curl http://localhost:8000/health

# Yellow - check logs
⚠️ API error but bot still running
⚠️ Position not opened but order sent

# Red - stop and fix
❌ Cannot connect to Bybit
❌ API key not found
❌ Python service down
```

---

## ⏱️ Daily Routine

```bash
# Morning - Check overnight activity
tail -n 100 packages/backend/logs/combined.log

# Check if bot made trades
grep "Order placed" packages/backend/logs/combined.log

# Review P&L
curl http://localhost:4000/api/positions

# Check if any errors
tail -f packages/backend/logs/error.log
```

---

## 🎯 Next Steps

1. **Test locally on testnet** (3 days)
2. **Monitor 24/7** (1 week)
3. **Small live trades** (1 week)
4. **Scale up gradually** (ongoing)

---

## 📚 Full Documentation

- **Setup & Deploy** → `PRODUCTION_BOT_GUIDE.md`
- **Testing & API** → `TESTING_GUIDE.md`
- **Architecture** → `IMPLEMENTATION_SUMMARY.md`
- **This quick ref** → `QUICK_REFERENCE.md`

---

## 🆘 Emergency Stop

```bash
# Stop backend
pkill -f "node bot.js"

# Stop Python
pkill -f "uvicorn"

# Emergency close position (curl)
curl -X POST http://localhost:4000/api/position/close \
  -H "Content-Type: application/json" \
  -d '{"symbol": "BTCUSDT"}'
```

---

**Last Updated:** March 24, 2024  
**Version:** 1.0.0  
✅ **Production Ready**

---

**Made with ❤️ for automated Bitcoin trading**
