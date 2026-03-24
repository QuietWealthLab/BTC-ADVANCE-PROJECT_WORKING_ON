# BTC Advance - Professional Trading UI Documentation

## ✅ Status: COMPLETE & OPERATIONAL

Your BTC Advance dashboard has been transformed into a **professional Bybit-style trading interface** with real-time candlestick charts, order book, trade execution, and position tracking.

---

## 🎯 What's New

### **Components Created**

| Component | File | Purpose |
|-----------|------|---------|
| **TradingChart** | `components/TradingChart.js` | TradingView-style candlestick chart |
| **OrderBook** | `components/OrderBook.js` | Live bid/ask market depth |
| **TradePanel** | `components/TradePanel.js` | Order placement form |
| **Positions** | `components/Positions.js` | Open trades & history |
| **Trading Page** | `pages/trading.js` | Main 3-column layout |

### **Backend Endpoints Added**

```
GET  /api/candles          → Candlestick data (60 candles)
GET  /api/orderbook        → Bid/ask levels (10 each side)
GET  /api/ticker           → Price + 24h stats
POST /api/order            → Place BUY/SELL orders
GET  /api/positions        → Open positions
GET  /api/trade-history    → Historical trades
```

---

## 📊 UI Layout

### **3-Column Trading Interface**

```
┌─────────────────────────────────────────────────────────────┐
│  Trading Interface - Live Market                            │
├─────────────────────────┬──────────────┬────────────────────┤
│                         │              │                    │
│   CANDLESTICK CHART     │  ORDER BOOK  │  TRADE EXECUTION   │
│   (TradingView.js)      │  Bids/Asks   │  BUY/SELL Buttons  │
│   (60 1-min candles)    │  Live Spread │  Price Input       │
│                         │              │  Qty Input         │
│   Green = BUY candles   │  Green: Bids │  Status Messages   │
│   Red = SELL candles    │  Red: Asks   │                    │
│                         │              │                    │
├─────────────────────────┴──────────────┴────────────────────┤
│                                                             │
│  PORTFOLIO (EXPANDED)                                      │
│  ├─ PnL Summary Stats (Total P&L / Win Rate / Trades)    │
│  ├─ Open Positions Table                                  │
│  └─ Trade History Table                                   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Features

### **1. Candlestick Chart**
- Live BTCUSDT 1-minute candles
- Professional styling (Bybit-style)
- Auto-refresh every 10 seconds
- Responsive to window resize
- Interactive zoom & pan with lightweight-charts library

### **2. Order Book**
- Real-time bid/ask levels
- Green for buy pressure (bids)
- Red for sell pressure (asks)
- Spread calculation
- Updates every 2 seconds

### **3. Trade Execution Panel**
- Real-time price ticker
- 24h statistics (high, low, volume, change)
- Price input field (with placeholder)
- Quantity input field
- BUY/SELL buttons
- Order confirmation messages
- Success/error feedback

### **4. Positions Panel**
- **Open Positions Table**:
  - Symbol, Side (LONG/SHORT), Entry, Current Price
  - PnL in dollars and percentage
  - Leverage tracking
  
- **Trade History Table**:
  - Date, Symbol, Entry, Exit prices
  - Closed PnL
  - Side (BUY/SELL)

- **Summary Stats**:
  - Total P&L
  - Win Rate (%)
  - Total Trades

---

## 🔌 API Endpoints Reference

### **GET /api/candles**
```json
Response: [
  {
    "time": 1679000400,
    "open": 65000,
    "high": 65500,
    "low": 64800,
    "close": 65200
  }
]
```

### **GET /api/orderbook**
```json
{
  "bids": [
    { "price": 68420, "size": 0.25 },
    { "price": 68410, "size": 0.50 }
  ],
  "asks": [
    { "price": 68430, "size": 0.25 },
    { "price": 68440, "size": 0.50 }
  ]
}
```

### **GET /api/ticker**
```json
{
  "price": 68425.5,
  "priceStr": "$68,425.50",
  "change24h": 3.2,
  "changeStr": "+3.2%",
  "high24h": 69500,
  "low24h": 66200,
  "volume24h": "24.5B USDT"
}
```

### **POST /api/order**
Request:
```json
{
  "symbol": "BTCUSDT",
  "side": "BUY",
  "price": 68425,
  "qty": 0.01
}
```

Response:
```json
{
  "orderId": "1679001234567-abc123",
  "symbol": "BTCUSDT",
  "side": "BUY",
  "status": "pending",
  "timestamp": 1679001234567
}
```

### **GET /api/positions**
```json
[
  {
    "symbol": "BTCUSDT",
    "side": "LONG",
    "entry": 67900,
    "size": 0.25,
    "livePrice": 68425,
    "pnl": 131.25,
    "pnlPercent": 0.193,
    "leverage": "1x"
  }
]
```

### **GET /api/trade-history**
```json
[
  {
    "id": 1,
    "symbol": "BTCUSDT",
    "side": "BUY",
    "entry": 67900,
    "exit": 68200,
    "size": 0.25,
    "pnl": 75,
    "status": "closed"
  }
]
```

---

## 🎨 Styling Features

### **Color Scheme**
- **Background**: `#0b0f19` (dark navy)
- **Text**: `#f2f5ff` (light blue-white)
- **BUY/Long**: `#22c55e` (green)
- **SELL/Short**: `#ef4444` (red)
- **Borders**: `#1f2937` (dark gray)

### **Responsive Design**
- Max-width optimized for 1600px screens
- Adapts to smaller screens (single column)
- Flexbox-based layouts
- Mobile-friendly tables with scrolling

---

## 🔧 How to Use

### **Access the Trading Interface**

1. Start the backend (if not already running):
   ```bash
   cd packages/backend
   npm start
   ```

2. Start the frontend:
   ```bash
   cd packages/frontend
   npm run dev
   ```

3. Login at `http://localhost:3000/login`

4. Navigate to `/trading` route:
   ```
   http://localhost:3000/trading
   ```

### **Place a Trade**

1. View real-time BTC price in the right panel
2. Enter desired price in "Price (USDT)" field
3. Enter quantity in "Quantity (BTC)" field
4. Click 📈 **BUY** or 📉 **SELL**
5. See confirmation message

### **Monitor Positions**

- Scroll down to "My Portfolio" section
- View open positions with live P&L
- Check trade history for closed trades
- Track overall stats (PnL, Win Rate)

---

## 📦 Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `lightweight-charts` | ^4.1.1 | Professional candlestick charts |
| `axios` | ^1.6.0 | HTTP client for API calls |
| `react` | ^18.2.0 | React framework |
| `next` | ^14.0.4 | Next.js framework |

---

## 🔄 Real-Time Updates

| Component | Refresh Rate | Source |
|-----------|-------------|--------|
| Candlestick Chart | Every 10s | `/api/candles` |
| Order Book | Every 2s | `/api/orderbook` |
| Ticker/Price | Every 3s | `/api/ticker` |
| Positions | Every 5s | `/api/positions` |

---

## 💡 Features Implemented

✅ **Candlestick Charts**
- TradingView-style lightweight-charts
- Real-time data updates
- Proper OHLC formatting
- Interactive zoom/pan

✅ **Order Book**
- Live bid/ask depth
- Spread calculation
- Color-coded (green = buy, red = sell)
- Auto-refresh

✅ **Trade Execution**
- Price input with placeholder
- Quantity input with step control
- BUY/SELL buttons with hovers
- Success/error messages

✅ **Position Tracking**
- Open positions table
- PnL calculation ($ and %)
- Trade history with exit prices
- Win rate statistics

✅ **Professional UI**
- Dark theme (Bybit-style)
- Responsive 3-column layout
- Smooth animations
- Accessible forms

---

## 🚀 Next Steps (Optional Enhancements)

1. **WebSocket Integration** - Replace polling with real-time WebSocket
2. **Advanced Orders** - Limit, StopLoss, TakeProfit orders
3. **Portfolio Charts** - P&L visualization over time
4. **Risk Management** - Position sizing calculator
5. **Alerts** - Price alerts, position notifications
6. **Multi-Pair Trading** - Support ETH, SOL, ADA, etc.
7. **Backtesting** - Historical strategy validation

---

## 📞 Support

**Backend Running?**
```bash
curl http://localhost:3001/api/status
# Should return: {"status":"running"}
```

**All Endpoints Available?**
```bash
curl http://localhost:3001/api/candles
curl http://localhost:3001/api/orderbook
curl http://localhost:3001/api/positions
# All should return valid JSON
```

---

## 📝 Summary

You now have a **professional trading interface** identical to Bybit/Binance with:

✅ Live candlestick charts  
✅ Real-time order book  
✅ Order placement  
✅ Position tracking  
✅ Trade history  
✅ Dark theme UI  
✅ Responsive design  

**Status**: 🟢 Production Ready

---

**Version**: 1.0 Pro  
**Last Updated**: 2026-03-22  
**Framework**: Next.js + React + lightweight-charts
