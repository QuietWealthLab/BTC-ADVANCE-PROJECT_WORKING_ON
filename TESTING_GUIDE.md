# Testing & API Examples

Complete guide for testing the production trading bot with curl, Node.js, and Python clients.

## Quick Test Checklist

- [ ] Environment configured (.env file)
- [ ] Backend dependencies installed
- [ ] Python dependencies installed
- [ ] Python AI service running on :8000
- [ ] Node backend running on :4000
- [ ] Bybit testnet connectivity verified

---

## 1. Health Checks

### Backend Health
```bash
curl http://localhost:4000/api/status
```

Expected Response:
```json
{
  "success": true,
  "status": "online",
  "timestamp": 1711270245123,
  "btcPrice": 68425.50,
  "version": "1.0.0",
  "apis": {
    "bybit": "connected",
    "ai": "available"
  }
}
```

### AI Service Health
```bash
curl http://localhost:8000/health
```

Expected Response:
```json
{
  "status": "healthy",
  "timestamp": "2024-03-24T10:30:45.123456",
  "signal_count": 42
}
```

---

## 2. Testing Trading Endpoints

### 2.1 Get Balance
```bash
curl http://localhost:4000/api/balance
```

### 2.2 Get Current Price
```bash
curl http://localhost:4000/api/price
```

### 2.3 Get Candlestick Data
```bash
# Default: 100 candles, 1-minute interval
curl "http://localhost:4000/api/candles"

# Custom: 50 candles, 5-minute interval
curl "http://localhost:4000/api/candles?limit=50&interval=5"

# Different symbol
curl "http://localhost:4000/api/candles?symbol=ETHUSDT&limit=100"
```

### 2.4 Get Open Positions
```bash
curl http://localhost:4000/api/positions
```

### 2.5 Get Order History
```bash
# Default: 50 orders
curl "http://localhost:4000/api/orders"

# Last 10 orders
curl "http://localhost:4000/api/orders?limit=10"
```

### 2.6 Place a Market Order
```bash
# Buy 0.1 BTC at market price
curl -X POST http://localhost:4000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "side": "Buy",
    "qty": 0.1,
    "symbol": "BTCUSDT"
  }'

# Sell with stop-loss and take-profit
curl -X POST http://localhost:4000/api/order \
  -H "Content-Type: application/json" \
  -d '{
    "side": "Sell",
    "qty": 0.05,
    "symbol": "BTCUSDT",
    "stopLoss": 66000,
    "takeProfit": 70000
  }'
```

### 2.7 Cancel an Order
```bash
curl -X POST http://localhost:4000/api/order/cancel \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order_id_here",
    "symbol": "BTCUSDT"
  }'
```

### 2.8 Close a Position
```bash
curl -X POST http://localhost:4000/api/position/close \
  -H "Content-Type: application/json" \
  -d '{"symbol": "BTCUSDT"}'
```

---

## 3. Testing AI Service

### 3.1 Get Prediction
```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "price": 68000.50,
    "rsi": 35.2,
    "ema": 67500.00
  }'
```

Expected Response:
```json
{
  "signal": "BUY",
  "confidence": 0.85,
  "reasoning": "RSI oversold (35.2) + EMA bullish (price > EMA)",
  "timestamp": "2024-03-24T10:30:45.123456"
}
```

### 3.2 Get Strategy Configuration
```bash
curl http://localhost:8000/config
```

### 3.3 Get Signal Statistics
```bash
curl http://localhost:8000/stats
```

### 3.4 Get Signal History
```bash
# Last 20 signals
curl "http://localhost:8000/history?limit=20"

# Last 100 signals
curl "http://localhost:8000/history?limit=100"
```

---

## 4. Node.js Client Examples

### Install axios (if not already installed)
```bash
npm install axios
```

### Complete Trading Client
```javascript
// trading-client.js
const axios = require('axios');

const API_BASE = 'http://localhost:4000';
const AI_API = 'http://localhost:8000';

class TradingClient {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE,
      timeout: 10000
    });
    this.aiApi = axios.create({
      baseURL: AI_API,
      timeout: 5000
    });
  }

  // Get balance
  async getBalance() {
    try {
      const response = await this.api.get('/api/balance');
      return response.data.data;
    } catch (error) {
      console.error('Balance error:', error.message);
    }
  }

  // Get price
  async getPrice(symbol = 'BTCUSDT') {
    try {
      const response = await this.api.get('/api/price');
      return response.data.data;
    } catch (error) {
      console.error('Price error:', error.message);
    }
  }

  // Get positions
  async getPositions() {
    try {
      const response = await this.api.get('/api/positions');
      return response.data.data;
    } catch (error) {
      console.error('Positions error:', error.message);
    }
  }

  // Place order
  async placeOrder(side, qty, symbol = 'BTCUSDT', options = {}) {
    try {
      const response = await this.api.post('/api/order', {
        side,
        qty,
        symbol,
        ...options
      });
      return response.data.data;
    } catch (error) {
      console.error('Order error:', error.message);
    }
  }

  // Get prediction from AI
  async getPrediction(price, rsi, ema) {
    try {
      const response = await this.aiApi.post('/predict', {
        price,
        rsi,
        ema
      });
      return response.data;
    } catch (error) {
      console.error('Prediction error:', error.message);
    }
  }

  // Get candles
  async getCandles(symbol = 'BTCUSDT', interval = '1', limit = 100) {
    try {
      const response = await this.api.get('/api/candles', {
        params: { symbol, interval, limit }
      });
      return response.data.data;
    } catch (error) {
      console.error('Candles error:', error.message);
    }
  }

  // Test all endpoints
  async runFullTest() {
    console.log('\n=== BTC TRADING BOT - FULL API TEST ===\n');

    // 1. Check status
    console.log('1️⃣ System Status:');
    try {
      const status = await this.api.get('/api/status');
      console.log('  ✓ Backend:', status.data.status);
      console.log('  ✓ BTC Price:', `$${status.data.btcPrice}`);
      console.log('  ✓ Bybit:', status.data.apis.bybit);
      console.log('  ✓ AI:', status.data.apis.ai);
    } catch (error) {
      console.log('  ✗ Status check failed:', error.message);
    }

    // 2. Get balance
    console.log('\n2️⃣ Account Balance:');
    const balance = await this.getBalance();
    if (balance) {
      console.log(`  ✓ Total: $${balance.totalBalance.toFixed(2)}`);
      console.log(`  ✓ Available: $${balance.availableBalance.toFixed(2)}`);
    }

    // 3. Get price
    console.log('\n3️⃣ BTC Price:');
    const price = await this.getPrice();
    if (price) {
      console.log(`  ✓ Price: $${price.price.toFixed(2)}`);
      console.log(`  ✓ 24h Change: ${price.change24h.toFixed(2)}%`);
      console.log(`  ✓ 24h High: $${price.high24h.toFixed(2)}`);
      console.log(`  ✓ 24h Low: $${price.low24h.toFixed(2)}`);
    }

    // 4. Get positions
    console.log('\n4️⃣ Open Positions:');
    const positions = await this.getPositions();
    if (positions && positions.length > 0) {
      positions.forEach((pos, i) => {
        console.log(`  Position ${i + 1}:`);
        console.log(`    - Symbol: ${pos.symbol}`);
        console.log(`    - Side: ${pos.side}`);
        console.log(`    - Size: ${pos.size}`);
        console.log(`    - Entry: $${pos.entryPrice}`);
        console.log(`    - P&L: $${pos.pnl.toFixed(2)} (${pos.pnlPercent.toFixed(2)}%)`);
      });
    } else {
      console.log('  ℹ No open positions');
    }

    // 5. Get candles
    console.log('\n5️⃣ Candlestick Data:');
    const candles = await this.getCandles('BTCUSDT', '1', 10);
    if (candles && candles.length > 0) {
      const lastCandle = candles[candles.length - 1];
      console.log(`  ✓ Total candles: ${candles.length}`);
      console.log(`  Last candle:`);
      console.log(`    - Open: $${lastCandle.open}`);
      console.log(`    - High: $${lastCandle.high}`);
      console.log(`    - Low: $${lastCandle.low}`);
      console.log(`    - Close: $${lastCandle.close}`);
    }

    // 6. Get AI prediction
    console.log('\n6️⃣ AI Prediction:');
    if (price && candles) {
      // Simple EMA calculation for demo
      const ema = candles.reduce((sum, c) => sum + c.close, 0) / candles.length;
      const rsi = 45; // Demo value
      
      const prediction = await this.getPrediction(price.price, rsi, ema);
      if (prediction) {
        console.log(`  Signal: ${prediction.signal}`);
        console.log(`  Confidence: ${(prediction.confidence * 100).toFixed(0)}%`);
        console.log(`  Reasoning: ${prediction.reasoning}`);
      }
    }

    console.log('\n✅ Test completed!\n');
  }
}

// Run test
const client = new TradingClient();
client.runFullTest();

module.exports = TradingClient;
```

Run the test:
```bash
node trading-client.js
```

---

## 5. Python Client Examples

### Install requests (if not already installed)
```bash
pip install requests
```

### Complete Trading Client
```python
# trading_client.py
import requests
import json
from typing import Dict, Optional

class TradingClient:
    def __init__(self, backend_url='http://localhost:4000', ai_url='http://localhost:8000'):
        self.backend_url = backend_url
        self.ai_url = ai_url
        self.session = requests.Session()
        self.session.timeout = 10

    def get_status(self) -> Dict:
        """Get bot status"""
        try:
            response = self.session.get(f'{self.backend_url}/api/status')
            return response.json()
        except Exception as e:
            print(f'Status error: {e}')
            return None

    def get_balance(self) -> Dict:
        """Get account balance"""
        try:
            response = self.session.get(f'{self.backend_url}/api/balance')
            return response.json()['data']
        except Exception as e:
            print(f'Balance error: {e}')
            return None

    def get_price(self, symbol='BTCUSDT') -> Dict:
        """Get current price"""
        try:
            response = self.session.get(f'{self.backend_url}/api/price')
            return response.json()['data']
        except Exception as e:
            print(f'Price error: {e}')
            return None

    def get_positions(self) -> list:
        """Get open positions"""
        try:
            response = self.session.get(f'{self.backend_url}/api/positions')
            return response.json()['data']
        except Exception as e:
            print(f'Positions error: {e}')
            return []

    def get_candles(self, symbol='BTCUSDT', interval='1', limit=100) -> list:
        """Get candlestick data"""
        try:
            response = self.session.get(
                f'{self.backend_url}/api/candles',
                params={'symbol': symbol, 'interval': interval, 'limit': limit}
            )
            return response.json()['data']
        except Exception as e:
            print(f'Candles error: {e}')
            return []

    def place_order(self, side: str, qty: float, symbol='BTCUSDT', **kwargs) -> Dict:
        """Place a market order"""
        try:
            data = {
                'side': side,
                'qty': qty,
                'symbol': symbol,
                **kwargs
            }
            response = self.session.post(f'{self.backend_url}/api/order', json=data)
            return response.json()['data']
        except Exception as e:
            print(f'Order error: {e}')
            return None

    def get_prediction(self, price: float, rsi: float, ema: float) -> Dict:
        """Get AI prediction"""
        try:
            data = {'price': price, 'rsi': rsi, 'ema': ema}
            response = self.session.post(f'{self.ai_url}/predict', json=data)
            return response.json()
        except Exception as e:
            print(f'Prediction error: {e}')
            return None

    def run_tests(self):
        """Run complete test suite"""
        print('\n=== BTC TRADING BOT - FULL API TEST ===\n')

        # 1. Status
        print('1️⃣ System Status:')
        status = self.get_status()
        if status and status.get('success'):
            print(f'  ✓ Backend: {status["status"]}')
            print(f'  ✓ BTC Price: ${status["btcPrice"]:.2f}')
            print(f'  ✓ Bybit: {status["apis"]["bybit"]}')

        # 2. Balance
        print('\n2️⃣ Account Balance:')
        balance = self.get_balance()
        if balance:
            print(f'  ✓ Total: ${balance["totalBalance"]:.2f}')
            print(f'  ✓ Available: ${balance["availableBalance"]:.2f}')

        # 3. Price
        print('\n3️⃣ BTC Price:')
        price_data = self.get_price()
        if price_data:
            print(f'  ✓ Price: ${price_data["price"]:.2f}')
            print(f'  ✓ 24h Change: {price_data["change24h"]:.2f}%')

        # 4. Positions
        print('\n4️⃣ Open Positions:')
        positions = self.get_positions()
        if positions:
            for i, pos in enumerate(positions, 1):
                print(f'  Position {i}: {pos["symbol"]} {pos["side"]} {pos["size"]}')
                print(f'    PnL: ${pos["pnl"]:.2f} ({pos["pnlPercent"]:.2f}%)')
        else:
            print('  ℹ No open positions')

        # 5. Candles
        print('\n5️⃣ Candlestick Data:')
        candles = self.get_candles('BTCUSDT', '1', 10)
        if candles:
            last = candles[-1]
            print(f'  ✓ Total: {len(candles)} candles')
            print(f'  Last: O:{last["open"]} H:{last["high"]} L:{last["low"]} C:{last["close"]}')

        # 6. AI Prediction
        print('\n6️⃣ AI Prediction:')
        if price_data and candles:
            ema = sum(c['close'] for c in candles) / len(candles)
            prediction = self.get_prediction(price_data['price'], 45, ema)
            if prediction:
                print(f'  Signal: {prediction["signal"]}')
                print(f'  Confidence: {prediction["confidence"] * 100:.0f}%')
                print(f'  Reasoning: {prediction["reasoning"]}')

        print('\n✅ Test completed!\n')

if __name__ == '__main__':
    client = TradingClient()
    client.run_tests()
```

Run the test:
```bash
python trading_client.py
```

---

## 6. Load Testing

### Simple Load Test with Apache Bench
```bash
# Install apache-utils
sudo apt-get install apache2-utils

# Test /api/price endpoint (100 requests, 10 concurrent)
ab -n 100 -c 10 http://localhost:4000/api/price

# Test /api/positions endpoint
ab -n 100 -c 10 http://localhost:4000/api/positions
```

### Load Test with Apache JMeter
```bash
# Create test plan for BTC trading bot endpoints
jmeter -n -t trading_bot_test.jmx -l test_results.jtl
```

---

## 7. Stress Testing

### Test Rapid Consecutive Orders
```bash
#!/bin/bash
# test_orders.sh
for i in {1..10}; do
  curl -X POST http://localhost:4000/api/order \
    -H "Content-Type: application/json" \
    -d '{
      "side": "Buy",
      "qty": 0.01,
      "symbol": "BTCUSDT"
    }'
  sleep 1
done
```

---

## 8. Monitoring & Logs

### Watch Real-time Logs
```bash
# Combined logs
tail -f logs/combined.log

# Error logs only
tail -f logs/error.log

# Watch for specific keywords
tail -f logs/combined.log | grep "Order"
tail -f logs/combined.log | grep "ERROR"
```

### Log Search
```bash
# Find all BUY signals
grep "BUY" logs/combined.log

# Find all errors in last hour
grep "ERROR" logs/combined.log | tail -20

# Count trades executed
grep "Order placed" logs/combined.log | wc -l
```

---

## 9. Common Test Scenarios

### Scenario 1: Normal Trading Day
```bash
# 1. Check system is healthy
curl http://localhost:4000/api/status

# 2. Get current balance
curl http://localhost:4000/api/balance

# 3. Monitor price every minute
while true; do
  curl http://localhost:4000/api/price | jq .data.price
  sleep 60
done

# 4. Check positions every 5 minutes
watch -n 300 'curl -s http://localhost:4000/api/positions | jq'
```

### Scenario 2: Execute Trade
```bash
# 1. Get latest price
PRICE=$(curl -s http://localhost:4000/api/price | jq .data.price)

# 2. Calculate amount (0.1 BTC)
QTY=0.1

# 3. Place order
curl -X POST http://localhost:4000/api/order \
  -H "Content-Type: application/json" \
  -d "{
    \"side\": \"Buy\",
    \"qty\": $QTY,
    \"symbol\": \"BTCUSDT\",
    \"stopLoss\": $(echo \"$PRICE * 0.98\" | bc),
    \"takeProfit\": $(echo \"$PRICE * 1.05\" | bc)
  }"

# 4. Monitor position
curl http://localhost:4000/api/positions
```

### Scenario 3: Automated Analysis
```bash
#!/bin/bash
while true; do
  echo "=== $(date) ==="
  
  # Get price and indicator data
  PRICE=$(curl -s http://localhost:4000/api/price | jq .data.price)
  CANDLES=$(curl -s http://localhost:4000/api/candles | jq)
  
  # Calculate EMA (simplified)
  EMA=$(echo "$CANDLES" | jq '[.[].close] | add / length')
  
  # Get AI prediction
  SIGNAL=$(curl -s -X POST http://localhost:8000/predict \
    -H "Content-Type: application/json" \
    -d "{\"price\": $PRICE, \"rsi\": 45, \"ema\": $EMA}" | jq)
  
  echo "Price: \$$PRICE"
  echo "Signal: $SIGNAL"
  
  sleep 300  # Run every 5 minutes
done
```

---

## 10. Troubleshooting Tests

### Test returns 500 error
```bash
# Check backend logs
tail -n 50 logs/error.log

# Verify API key is not expired
echo $BYBIT_API_KEY

# Test Bybit connectivity directly
curl https://api.bybit.com/v5/market/tickers?category=linear&symbol=BTCUSDT
```

### AI Service not responding
```bash
# Check if Python service is running
ps aux | grep uvicorn

# Check AI logs
tail -f ai_service.log

# Restart manual test
python -m uvicorn app:app --reload --port 8000
```

### Timeout errors
```bash
# Increase timeout in client code
requests.get(url, timeout=30)  # Python
curl --max-time 30 http://localhost:4000/api/price  # Bash
```

---

## Summary

Test your trading bot with:
1. ✅ Health checks
2. ✅ Individual endpoint tests
3. ✅ Full integration tests
4. ✅ Load testing
5. ✅ Stress testing
6. ✅ Real trade execution
7. ✅ 24h monitoring

**Always test on testnet first! 🧪**

---

**Last Updated:** March 24, 2024
