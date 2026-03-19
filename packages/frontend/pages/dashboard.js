import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import MarketSnapshot from '../components/MarketSnapshot';
import TradeHistory from '../components/TradeHistory';
import TradeExecution from '../components/TradeExecution';
import { api } from '../lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [performance, setPerformance] = useState(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/api/performance');
        setPerformance(res.data.performance);
      } catch (error) {
        console.error('Unable to load performance', error);
      }
    };
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, fontSize: '2.2rem' }}>BTC Advance Dashboard</h1>
        <p style={{ marginTop: '0.5rem', color: 'rgba(242,245,255,0.7)' }}>
          Track live market data, execute orders, and review your performance.
        </p>
      </header>

      <MarketSnapshot />

      {performance && (
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ marginBottom: '1rem' }}>Performance</h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div
              style={{
                flex: '1 1 220px',
                padding: '1.5rem',
                borderRadius: 18,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Net P&L</h3>
              <p style={{ margin: '0.5rem 0 0', fontSize: '1.8rem', fontWeight: 700 }}>${performance.netPnl}</p>
            </div>

            <div
              style={{
                flex: '1 1 220px',
                padding: '1.5rem',
                borderRadius: 18,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Win Rate</h3>
              <p style={{ margin: '0.5rem 0 0', fontSize: '1.8rem', fontWeight: 700 }}>{performance.winRate}%</p>
            </div>

            <div
              style={{
                flex: '1 1 220px',
                padding: '1.5rem',
                borderRadius: 18,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.12)',
                boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.15rem' }}>Trades</h3>
              <p style={{ margin: '0.5rem 0 0', fontSize: '1.8rem', fontWeight: 700 }}>{performance.totalTrades}</p>
            </div>
          </div>
        </section>
      )}

      <TradeExecution />
      <TradeHistory />
    </div>
  );
}
