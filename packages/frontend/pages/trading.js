import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import TradingChart from '../components/TradingChart';
import OrderBook from '../components/OrderBook';
import TradePanel from '../components/TradePanel';
import Positions from '../components/Positions';

const tradingPageStyles = `
  .trading-page {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    background: #0b0f19;
    color: #f2f5ff;
    padding: 1.5rem;
    gap: 1.5rem;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #1f2937;
    padding-bottom: 1rem;
  }

  .header-title {
    font-size: 1.875rem;
    font-weight: 700;
    margin: 0;
  }

  .header-subtitle {
    font-size: 0.95rem;
    color: #9ca3af;
    margin: 0.5rem 0 0 0;
  }

  .trading-layout {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr;
    gap: 1.5rem;
    flex: 1;
    min-height: 0;
  }

  .chart-section {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .chart-container {
    flex: 1;
    border: 1px solid #1f2937;
    border-radius: 8px;
    padding: 1rem;
    background: #0b0f19;
    overflow: hidden;
  }

  .chart-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: #d1d5db;
    margin: 0 0 1rem 0;
  }

  .orderbook-wrapper {
    border: 1px solid #1f2937;
    border-radius: 8px;
    padding: 1rem;
    background: #0b0f19;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .orderbook-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: #d1d5db;
    margin: 0;
  }

  .trade-wrapper {
    border: 1px solid #1f2937;
    border-radius: 8px;
    padding: 1rem;
    background: #0b0f19;
    display: flex;
    flex-direction: column;
  }

  .trade-title {
    font-size: 0.95rem;
    font-weight: 600;
    color: #d1d5db;
    margin: 0 0 1.5rem 0;
  }

  .positions-section {
    margin-top: 2rem;
  }

  .positions-title {
    font-size: 1.25rem;
    font-weight: 700;
    margin: 0 0 1.5rem 0;
    color: #f2f5ff;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: rgba(34, 197, 94, 0.1);
    border: 1px solid #22c55e;
    border-radius: 4px;
    font-size: 0.875rem;
    color: #22c55e;
  }

  .status-badge::before {
    content: '';
    width: 0.5rem;
    height: 0.5rem;
    background: #22c55e;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  @media (max-width: 1600px) {
    .trading-layout {
      grid-template-columns: 1fr;
    }
  }
`;

export default function TradingPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#0b0f19',
        color: '#f2f5ff'
      }}>
        Loading trading interface...
      </div>
    );
  }

  return (
    <div className="trading-page">
      <style>{tradingPageStyles}</style>

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="header-title">Trading Interface</h1>
          <p className="header-subtitle">Professional BTC/USDT trading with real-time market data</p>
        </div>
        <div className="status-badge">Live Market</div>
      </div>

      {/* 3-Column Trading Layout */}
      <div className="trading-layout">
        {/* LEFT: Candlestick Chart */}
        <div className="chart-section">
          <div className="chart-container">
            <h3 className="chart-title">📊 BTCUSDT Chart (1min)</h3>
            <TradingChart />
          </div>
        </div>

        {/* MIDDLE: Order Book */}
        <div className="orderbook-wrapper">
          <h3 className="orderbook-title">📚 Order Book</h3>
          <OrderBook />
        </div>

        {/* RIGHT: Trade Execution */}
        <div className="trade-wrapper">
          <h3 className="trade-title">💰 Trade Execution</h3>
          <TradePanel />
        </div>
      </div>

      {/* BOTTOM: Positions & Trade History */}
      <div className="positions-section">
        <h2 className="positions-title">My Portfolio</h2>
        <Positions />
      </div>
    </div>
  );
}
