# 🚀 Turborepo Monorepo Setup & Getting Started

## ✅ Current Status

Your project has been successfully configured as a **Turborepo monorepo** with the following structure:

```
BTC ADVANCE PROJECT/
├── packages/
│   ├── backend/           (@btc-trading/backend)
│   │   ├── server.js
│   ├── package.json
│   │   └── services/
│   │       ├── marketData.js
│   │       ├── indicators.js
│   │       ├── strategy.js
│   │       ├── riskManager.js
│   │       ├── tradeExecutor.js
│   │       ├── aiClient.js
│   │       └── configService.js
│   │
│   └── frontend/           (@btc-trading/frontend)
│       ├── pages/
│       │   ├── index.js
│       │   ├── dashboard.js
│       │   ├── settings.js
│       │   └── login.js
│       ├── components/
│       │   ├── Dashboard.js
│       │   ├── MarketSnapshot.js
│       │   ├── TradeExecution.js
│       │   ├── TradeHistory.js
│       │   ├── Layout.js
│       │   └── ...
│       └── package.json
│
├── ai-service/             (Python FastAPI)
│   ├── app.py
│   ├── model.py
│   ├── train.py
│   └── requirements.txt
│
├── turbo.json             (Turborepo config)
├── package.json           (Root monorepo config)
├── README.md              (Full documentation)
├── .gitignore             (Git ignore rules)
└── node_modules/          (Dependencies)
```

## 🔧 Configuration Files Created/Updated

### 1. **Root `package.json`**
- Configured npm workspaces for `packages/*`
- Added Turborepo scripts for parallel execution
- Installed `turbo@^1.12.4` as dev dependency

### 2. **`turbo.json`**
- Defined pipeline for build, dev, start, test, lint tasks
- Configured caching for optimized builds
- Set up task dependencies

### 3. **`packages/backend/package.json`**
- Renamed to scoped package: `@btc-trading/backend`
- All original dependencies preserved
- Added `clean` script

### 4. **`packages/frontend/package.json`**
- Renamed to scoped package: `@btc-trading/frontend`
- All original dependencies preserved
- Added `clean` script

## 📦 Installation Steps

### Step 1: Install Dependencies

```bash
cd "C:\Users\bride\Desktop\BTC ADVANCE PROJECT"
npm install
```

This will install:
- Root dependencies (including Turborepo)
- Backend workspace dependencies (Express, axios, etc.)
- Frontend workspace dependencies (Next.js, React, etc.)

### Step 2: Verify Installation

```bash
# Check project structure
npm ls --workspaces

# Verify Turborepo
npx turbo --version  # Should show 1.13.4+
```

## 🎯 Running the Application

### Option A: Run Everything in Parallel (Recommended for Development)

```bash
npm run dev
```

This starts:
- **Frontend** on `http://localhost:3000`
- **Backend** on `http://localhost:3001`

Both services run simultaneously with hot-reload enabled.

### Option B: Run Services Separately

#### Terminal 1 - Start Backend:
```bash
npm run dev:backend
```
Backend runs on `http://localhost:3001`

#### Terminal 2 - Start Frontend:
```bash
npm run dev:frontend
```
Frontend runs on `http://localhost:3000`

### Option C: Production Mode

```bash
# Build all packages (optimized)
npm run build

# Terminal 1 - Start backend
npm run start:backend

# Terminal 2 - Start frontend
npm run start:frontend
```

## 📝 Available Commands

### Development Commands

```bash
# Run all services in parallel (dev mode)
npm run dev

# Run specific service (dev mode)
npm run dev:backend    # Backend only
npm run dev:frontend   # Frontend only

# Build for production
npm run build

# Start services (production mode)
npm run start:backend   # Backend only
npm run start:frontend  # Frontend only
```

### Analysis & Testing

```bash
# Run backtesting
npm run backtest

# Generate synthetic historical data
npm run generate-data

# Run tests
npm run test

# Lint code
npm run lint
```

### Maintenance

```bash
# Clean all artifacts
npm run clean  # Removes node_modules, .next, dist, etc.

# Install dependencies across all workspaces
npm install
```

## 🌐 Accessing the Application

Once running, access:

### Frontend Dashboard
```
http://localhost:3000
```

**Available Pages:**
- `/dashboard` - Main trading interface
- `/settings` - Configure API credentials
- `/login` - Demo login

### Backend API
```
http://localhost:3001
```

**Key Endpoints:**
- `GET /api/market` - Market snapshot
- `POST /api/execute` - Execute trade
- `GET /api/orders` - List orders
- `GET /api/performance` - Performance metrics
- `POST /api/backtest` - Run backtest
- `GET /api/status` - Server status

## 🔑 Configuration

### Backend Environment Variables

Create `packages/backend/.env`:

```env
# API Configuration (Optional)
BYBIT_API_KEY=your_api_key_here
BYBIT_API_SECRET=your_api_secret_here

# Server Config
PORT=3001
NODE_ENV=development
```

### Frontend Configuration

Frontend connects to backend automatically at `http://localhost:3001`

To change backend URL, edit `packages/frontend/lib/api.js`:
```javascript
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';
```

## ⚡ Turborepo Features in Use

### 1. Parallel Execution
```bash
npm run dev  # Runs frontend + backend simultaneously
```

### 2. Smart Caching
```bash
npm run build  # Only rebuilds changed packages
```

### 3. Filtered Tasks
```bash
npx turbo run dev --filter=@btc-trading/backend  # Only backend
```

### 4. Task Dependencies
- `build` task depends on `^build` (dependencies build first)
- `dev` and `start` are persistent tasks (no caching)

## 🧪 Testing the Setup

### 1. Check Backend Server

```bash
curl http://localhost:3001/api/status
# Expected response: {"status":"running"}
```

### 2. Check Market Data

```bash
curl http://localhost:3001/api/market
# Returns market snapshot with candles
```

### 3. Check Frontend

Open browser and visit `http://localhost:3000`
- Should load the login page
- Dashboard accessible after login

### 4. Check Workspace Structure

```bash
npm ls --workspaces
# Shows all packages and dependencies
```

## 📊 Project Statistics

- **Workspaces**: 2 (backend, frontend)
- **Total Dependencies**: 30+
- **Backend Packages**: Express, Axios, Winston, Technicalindicators
- **Frontend Packages**: Next.js, React, Recharts, Lightweight-Charts
- **Build Tool**: Turborepo v1.13.4+

## 🚀 Next Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Mode**
   ```bash
   npm run dev
   ```

3. **Open Frontend**
   - Navigate to `http://localhost:3000`
   - Login with demo credentials

4. **Test Market Data**
   - Check `/api/market` endpoint
   - View live chart on dashboard

5. **Configure API Keys** (Optional)
   - Go to Settings page
   - Enter Bybit API credentials
   - Enable live trading

6. **Run Backtest**
   ```bash
   npm run backtest
   ```

## 🐛 Troubleshooting

### Problem: Port 3001 Already in Use
```bash
# Kill process using port
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Or use different port
PORT=3002 npm run dev:backend
```

### Problem: Frontend Can't Connect to Backend
```bash
# Ensure backend is running
curl http://localhost:3001/api/status

# Check frontend logs in browser console (F12)
```

### Problem: npm install fails
```bash
# Clear npm cache
npm cache clean --force

# Remove lock files
rm package-lock.json

# Retry install
npm install
```

### Problem: Turborepo cache issue
```bash
npm run clean
npm install
npm run build
```

## 📚 Documentation Files

- **README.md** - Full project documentation
- **SETUP.md** - This file
- **turbo.json** - Turborepo pipeline configuration
- **packages/backend/.env.example** - Backend env vars
- **packages/frontend/next.config.js** - Frontend config

## 🎓 Learning Resources

- [Turborepo Docs](https://turbo.build/)
- [npm Workspaces](https://docs.npmjs.com/cli/using-npm/workspaces)
- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Guide](https://expressjs.com/)

## ✨ Benefits of This Setup

1. **Monorepo Management** - Single repository for all services
2. **Code Sharing** - Share utilities between packages
3. **Faster Builds** - Turborepo caches unchanged packages
4. **Easy Deployment** - Build and deploy each package independently
5. **Better Organization** - Clear separation of concerns
6. **Scalability** - Easy to add more packages/services

---

**Status**: ✅ Turborepo monorepo fully configured and ready to use!

Next command: `npm install && npm run dev`
