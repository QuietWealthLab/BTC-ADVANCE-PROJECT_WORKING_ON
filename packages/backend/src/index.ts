import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import winston from 'winston';
import { WebSocketServer } from 'ws';
import http from 'http';

// Import routes and services
import { marketDataRouter } from './routes/marketData';
import { tradingRouter } from './routes/trading';
import { strategyRouter } from './routes/strategy';
import { signalsRouter } from './routes/signals';
import { userRouter } from './routes/users';
import { indicatorsRouter } from './routes/indicators';

dotenv.config();

// Logger setup
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'btc-trading-backend' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }));
}

global.logger = logger;

const app: Express = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`, { ip: req.ip });
  next();
});

// Routes
app.use('/api/market', marketDataRouter);
app.use('/api/trading', tradingRouter);
app.use('/api/strategy', strategyRouter);
app.use('/api/signals', signalsRouter);
app.use('/api/users', userRouter);
app.use('/api/indicators', indicatorsRouter);

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

// Create HTTP server for WebSocket support
const server = http.createServer(app);

// WebSocket setup
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  logger.info('WebSocket client connected');
  
  ws.on('message', (data) => {
    logger.info('WebSocket message received');
    try {
      const message = JSON.parse(data.toString());
      // Handle different message types here
      if (message.type === 'SUBSCRIBE') {
        ws.send(JSON.stringify({ type: 'SUBSCRIBED', symbol: message.symbol }));
      }
    } catch (err) {
      logger.error('WebSocket message error:', err);
    }
  });

  ws.on('close', () => {
    logger.info('WebSocket client disconnected');
  });

  ws.on('error', (error) => {
    logger.error('WebSocket error:', error);
  });
});

// Start server
server.listen(port, () => {
  logger.info(`Server running on port ${port}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
