'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface TradeSignal {
  id: number;
  symbol: string;
  direction: string;
  confidence: number;
  entryPrice: number;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const [signals, setSignals] = useState<TradeSignal[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSignals = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/signals`);
        if (!response.ok) throw new Error('Failed to fetch signals');
        const data = await response.json();
        setSignals(data);

        // Generate mock chart data for demonstration
        const mockData = Array.from({ length: 24 }, (_, i) => ({
          time: `${i}:00`,
          price: 45000 + Math.random() * 2000,
          volume: Math.floor(Math.random() * 1000),
        }));
        setChartData(mockData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSignals();
  }, []);

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <nav className="border-b border-slate-700 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <div className="space-x-4">
              <Link href="/" className="hover:text-blue-400">Home</Link>
              <Link href="/signals" className="hover:text-blue-400">Signals</Link>
              <Link href="/settings" className="hover:text-blue-400">Settings</Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="mb-4 text-2xl font-bold">Price Chart</h2>
              {chartData.length > 0 && (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="price" stroke="#8b5cf6" fill="#8b5cf6" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>

            <div>
              <h2 className="mb-4 text-2xl font-bold">Recent Signals</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-slate-700">
                  <thead className="bg-slate-800">
                    <tr>
                      <th className="border border-slate-700 px-4 py-2">Symbol</th>
                      <th className="border border-slate-700 px-4 py-2">Direction</th>
                      <th className="border border-slate-700 px-4 py-2">Confidence</th>
                      <th className="border border-slate-700 px-4 py-2">Entry Price</th>
                      <th className="border border-slate-700 px-4 py-2">Status</th>
                      <th className="border border-slate-700 px-4 py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {signals.length > 0 ? (
                      signals.map((signal) => (
                        <tr key={signal.id} className="hover:bg-slate-800">
                          <td className="border border-slate-700 px-4 py-2">{signal.symbol}</td>
                          <td className={`border border-slate-700 px-4 py-2 ${signal.direction === 'BUY' ? 'text-green-400' : 'text-red-400'}`}>
                            {signal.direction}
                          </td>
                          <td className="border border-slate-700 px-4 py-2">{(signal.confidence * 100).toFixed(2)}%</td>
                          <td className="border border-slate-700 px-4 py-2">${signal.entryPrice.toFixed(2)}</td>
                          <td className="border border-slate-700 px-4 py-2">{signal.status}</td>
                          <td className="border border-slate-700 px-4 py-2">{new Date(signal.createdAt).toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="border border-slate-700 px-4 py-2 text-center">
                          No signals yet
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
