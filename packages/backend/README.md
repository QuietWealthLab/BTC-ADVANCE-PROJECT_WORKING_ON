# BTC Advance Trading Backend v2.0

Production-ready Node.js trading backend with Bybit V5 API integration, AI-powered signals, and automated risk management.

## 🚀 Features

- **Bybit V5 API Integration** - Correct HMAC SHA256 authentication
- **AI Signal Integration** - FastAPI service for trading signals
- **Risk Management** - Position sizing, stop-loss, take-profit
- **Auto Trading** - 60-second automated trading loops
- **Retry Logic** - Exponential backoff for API reliability
- **Modular Architecture** - Clean, scalable service structure

## 📁 Project Structure

```
packages/backend/
├── server.js              # Main application server
├── routes/
│   ├── market.js         # Market data endpoints
│   └── trade.js          # Trading endpoints
├── services/
│   ├── bybitService.js   # Bybit API client
│   ├── aiService.js      # AI prediction service
│   ├── riskService.js    # Risk management
│   ├── autoTradingService.js # Automated trading
│   └── logger.js         # Logging service
├── utils/
│   ├── signature.js      # V5 signature generation
│   └── retry.js          # Retry utilities
└── .env                  # Environment configuration
```

## 🔧 Installation

```bash
cd packages/backend
npm install
```

## ⚙️ Configuration

Create/update `.env` file:

```env
# Bybit API Credentials
BYBIT_API_KEY=your_api_key
BYBIT_API_SECRET=your_api_secret

# AI Service
AI_SERVICE_URL=http://localhost:8000

# Server
BACKEND_PORT=4000

# Trading
AUTO_TRADING_ENABLED=false
USE_TESTNET=false
```

## 🚀 Running

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

## 📡 API Endpoints

### Status
- `GET /api/status` - Service health check

### Market Data
- `GET /api/market` - Combined market data with AI signals
- `GET /api/price` - Current BTC price
- `GET /api/candles?symbol=BTCUSDT&interval=1&limit=100` - Candlestick data

### Trading
- `POST /api/order` - Place market/limit orders with risk management
- `GET /api/positions` - Get open positions
- `GET /api/trades` - Get trade history
- `POST /api/order/cancel` - Cancel orders
- `POST /api/position/close` - Close positions

## 🤖 AI Integration

The backend integrates with a FastAPI AI service:

**Request:**
```json
{
  "prices": [45000.0, 45100.0, 44900.0, ...]
}
```

**Response:**
```json
{
  "probability_up": 0.75,
  "signal": "BUY"
}
```

## 🎯 Risk Management

Automatic risk calculation:
- **Risk per trade**: 2% of account balance
- **Stop Loss**: 2% below entry price
- **Take Profit**: 4% above entry price
- **Position Size**: Calculated based on risk parameters

## 🔄 Auto Trading

When enabled, runs every 60 seconds:
1. Fetch market data
2. Get AI signal
3. Calculate risk parameters
4. Execute trades (BUY/SELL only)
5. Apply 5-minute trade cooldown

Enable with `AUTO_TRADING_ENABLED=true`

## 🔐 Bybit V5 Authentication

Correct signature format:
```
signature_payload = timestamp + apiKey + recvWindow + body
```

Headers:
```
X-BAPI-KEY: <api_key>
X-BAPI-SIGN: <signature>
X-BAPI-TIMESTAMP: <timestamp>
X-BAPI-RECV-WINDOW: 5000
Content-Type: application/json
```

## 🛡️ Error Handling

- Never crashes server
- Always returns valid JSON responses
- Comprehensive logging
- Fallback to mock data when APIs fail
- Exponential backoff retry logic

## 🧪 Testing

Test individual components:

```bash
# Test Bybit connection
curl http://localhost:4000/api/status

# Test market data
curl http://localhost:4000/api/market

# Test AI service
curl http://localhost:4000/api/market | jq .signal
```

## 📊 Monitoring

Check logs in `logs/` directory and monitor:
- API response times
- Error rates
- Trade execution success
- AI signal accuracy

## 🔧 Development

### Adding New Services

1. Create service in `services/` directory
2. Export from service file
3. Import in relevant route or service
4. Add error handling and logging

### Adding New Routes

1. Create route file in `routes/` directory
2. Import in `server.js`
3. Use `app.use('/api', routeModule)`

## 🚨 Production Deployment

1. Set `NODE_ENV=production`
2. Use PM2 for process management
3. Set up monitoring and alerts
4. Configure rate limiting
5. Use HTTPS in production
6. Regular backup of trade data

## 📈 Performance

- API requests cached where appropriate
- Connection pooling for Bybit API
- Efficient data structures
- Minimal memory footprint
- Fast startup time

## 🔒 Security

- API keys stored in environment variables
- Input validation on all endpoints
- Rate limiting on trading endpoints
- Secure headers middleware
- No sensitive data in logs

## 🤝 Contributing

1. Follow existing code style
2. Add comprehensive error handling
3. Write clear commit messages
4. Test thoroughly before committing
5. Update documentation

## 📝 License

Proprietary - BTC Advance Trading System