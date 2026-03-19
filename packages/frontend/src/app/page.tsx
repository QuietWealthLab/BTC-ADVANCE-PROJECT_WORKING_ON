'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface MarketData {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export default function Home() {
  const [marketData, setMarketData] = useState<MarketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/market/latest`);
        if (!response.ok) throw new Error('Failed to fetch market data');
        const data = await response.json();
        setMarketData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchMarketData();
    const interval = setInterval(fetchMarketData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <nav className="border-b border-slate-700 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">BTC Trading System</h1>
            <div className="space-x-4">
              <Link href="/dashboard" className="hover:text-blue-400">Dashboard</Link>
              <Link href="/signals" className="hover:text-blue-400">Signals</Link>
              <Link href="/settings" className="hover:text-blue-400">Settings</Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-4xl font-bold">Market Status</h2>
        
        {loading && <p>Loading market data...</p>}
        {error && <p className="text-red-400">Error: {error}</p>}
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {marketData.map((item) => (
            <div key={item.symbol} className="rounded-lg bg-slate-800 p-6">
              <h3 className="text-lg font-semibold">{item.symbol}</h3>
              <p className="mt-2 text-2xl font-bold">${item.price.toFixed(2)}</p>
              <p className={`mt-1 ${item.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <h3 className="mb-4 text-2xl font-bold">Quick Actions</h3>
          <div className="space-y-2">
            <Link href="/dashboard" className="block rounded-lg bg-blue-600 px-6 py-3 hover:bg-blue-700">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
