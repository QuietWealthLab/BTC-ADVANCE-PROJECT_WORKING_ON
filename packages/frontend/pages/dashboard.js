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
      <header className="mb-8">
        <h1 className="text-4xl font-bold m-0">BTC Advance Dashboard</h1>
        <p className="mt-2 text-gray-400">
          Track live market data, execute orders, and review your performance.
        </p>
      </header>

      <MarketSnapshot />

      {performance && (
        <section className="mb-10">
          <h2 className="mb-4 text-2xl font-semibold">Performance</h2>
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[220px] p-6 rounded-xl bg-white bg-opacity-6 border border-white border-opacity-12 shadow-xl">
              <h3 className="m-0 text-lg">Net P&L</h3>
              <p className="mt-2 text-3xl font-bold">${performance.netPnl}</p>
            </div>

            <div className="flex-1 min-w-[220px] p-6 rounded-xl bg-white bg-opacity-6 border border-white border-opacity-12 shadow-xl">
              <h3 className="m-0 text-lg">Win Rate</h3>
              <p className="mt-2 text-3xl font-bold">{performance.winRate}%</p>
            </div>

            <div className="flex-1 min-w-[220px] p-6 rounded-xl bg-white bg-opacity-6 border border-white border-opacity-12 shadow-xl">
              <h3 className="m-0 text-lg">Trades</h3>
              <p className="mt-2 text-3xl font-bold">{performance.totalTrades}</p>
            </div>
          </div>
        </section>
      )}

      <TradeExecution />
      <TradeHistory />
    </div>
  );
}
