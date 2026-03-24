# Quick Start Guide - BTC Trading System v2.0

## 1️⃣ Initial Setup (5 minutes)

### Windows PowerShell
```powershell
# Navigate to project
cd "C:\Users\bride\Desktop\BTC ADVANCE PROJECT"

# Install dependencies
npm install

# Copy environment template
Copy-Item .env.example .env.local
```

### macOS/Linux
```bash
cd ~/Desktop/BTC\ ADVANCE\ PROJECT
npm install
cp .env.example .env.local
```

## 2️⃣ Database Setup (3 minutes)

Create PostgreSQL database:
```bash
createdb btc_trading
```

Update `.env.local`:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/btc_trading
```

## 3️⃣ Python Environment (2 minutes)

```bash
cd ai-service
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
cd ..
```

## 4️⃣ Start All Services (1 minute)

```bash
npm run dev
```

Then open in browser:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001/api/health
- **AI Service**: http://localhost:8000/health

## 📦 Quick Commands

```bash
npm run dev              # Start all services
npm run dev:backend      # Backend only
npm run dev:frontend     # Frontend only
npm run type-check       # Check types
npm run lint             # Check code quality
npm run build            # Production build
npm run clean            # Clean all artifacts
npm run db:migrate       # Run migrations
npm run db:studio        # Drizzle Studio
```

## 🆘 Troubleshooting

**Port in use?**
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :3001
kill -9 <PID>
```

**DB connection error?**
```bash
# Verify PostgreSQL
psql -U postgres -c "SELECT 1"

# Check connection string in .env.local
```

**Module errors?**
```bash
npm install
npm run clean
npm install
```

---

**Full documentation**: Read [README.md](./README.md)

### Separate Terminals (Alternative)

**Terminal 1 - Backend**
```bash
npm run dev:backend
```

**Terminal 2 - Frontend**  
```bash
npm run dev:frontend
```

## Common Commands

| Command | What It Does |
|---------|-------------|
| `npm run dev` | Run frontend + backend together |
| `npm run dev:backend` | Backend only (port 3001) |
| `npm run dev:frontend` | Frontend only (port 3000) |
| `npm run build` | Build for production |
| `npm run backtest` | Run trading strategy backtest |
| `npm run generate-data` | Generate 9 years of synthetic BTC data |
| `npm run clean` | Delete all caches and node_modules |

## Configuration

### Add API Keys (Optional - for live trading)

1. Create file: `packages/backend/.env`
2. Add content:
```env
BYBIT_API_KEY=your_key_here
BYBIT_API_SECRET=your_secret_here
PORT=3001
NODE_ENV=development
```
3. Restart backend

## Checking Status

### Is backend running?
```bash
curl http://localhost:3001/api/status
```
Should return: `{"status":"running"}`

### Is frontend responding?
Navigate to http://localhost:3000 in browser

### See market data
```bash
curl http://localhost:3001/api/market
```

## Project Structure at a Glance

```
BTC ADVANCE PROJECT/
├── packages/
│   ├── backend/     (Express server on port 3001)
│   └── frontend/    (Next.js on port 3000)
├── ai-service/      (Python, optional)
├── turbo.json       (Build config)
├── package.json     (Monorepo config)
└── README.md        (Full docs)
```

## File Organization

### Backend (packages/backend/)
- `server.js` - Main server
- `services/` - Business logic
- `backtest.js` - Testing script
- `data/` - Historical data

### Frontend (packages/frontend/)  
- `pages/` - Routes
- `components/` - React components
- `lib/api.js` - Backend communication
- `context/` - State management

## Troubleshooting Quick Fixes

### Problem: Port 3001 in use
```bash
PORT=3002 npm run dev:backend
```

### Problem: npm is slow
```bash
npm cache clean --force
npm install
```

### Problem: Errors on start
```bash
npm run clean
npm install
npm run dev
```

## What to Expect

### Frontend (http://localhost:3000)
- Login page appears
- Dashboard shows live market data
- Real-time candlestick chart
- Trade execution interface
- Settings page for API credentials

### Backend (http://localhost:3001)
- Runs trading strategy every 10 minutes
- Serves market data to frontend
- Manages orders
- Calculates performance metrics
- Provides WebSocket updates (optional)

## Next Steps

1. ✅ Run `npm install`
2. ✅ Run `npm run dev`
3. ✅ Open http://localhost:3000
4. ✅ Add API keys in Settings (optional)
5. ✅ Test trade execution
6. ✅ View performance metrics

## Development Features

- **Hot Reload**: Changes auto-reload in dev mode
- **Real-time Charts**: Live candlestick updates
- **Caching**: Turborepo caches unchanged packages
- **Logging**: Check `packages/backend/logs/` for errors

## Learning Resources

- Full docs: See `README.md`
- Setup guide: See `SETUP.md`
- Project structure: See `STRUCTURE.md`
- API endpoints: See `README.md` section "🔌 Backend API"

---

**Start Command**: `npm run dev`
**Version**: Turborepo v1.13.4+
**Status**: Ready to use! 🎉
