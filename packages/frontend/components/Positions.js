import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Positions() {
  const [positions, setPositions] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ totalPnl: 0, winRate: 0, totalTrades: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [posRes, histRes] = await Promise.all([
          axios.get('http://localhost:4000/api/trades'),
          axios.get('http://localhost:4000/api/trades')
        ]);

        setPositions(posRes.data.trades || []);
        setHistory(histRes.data.trades || []);

        // Calculate stats
        const totalPnl = posRes.data.reduce((sum, p) => sum + p.pnl, 0);
        const winTrades = histRes.data.filter(t => t.pnl > 0).length;
        const winRate = histRes.data.length > 0 ? (winTrades / histRes.data.length * 100).toFixed(1) : 0;

        setStats({
          totalPnl,
          winRate,
          totalTrades: histRes.data.length
        });

        setLoading(false);
      } catch (error) {
        console.error('Failed to load positions:', error);
      }
    };

    loadData();
    const interval = setInterval(loadData, 5000);

    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="p-4 text-gray-400">Loading positions...</div>;

  return (
    <div className="flex flex-col gap-8">
      {/* Stats Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="p-4 bg-gray-800 border border-gray-700 rounded">
          <div className="text-xs text-gray-400 uppercase mb-2">Total PnL</div>
          <div className={`text-2xl font-bold ${stats.totalPnl >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ${stats.totalPnl?.toLocaleString() || '0'}
          </div>
        </div>
        <div className="p-4 bg-gray-800 border border-gray-700 rounded">
          <div className="text-xs text-gray-400 uppercase mb-2">Win Rate</div>
          <div className={`text-2xl font-bold ${stats.winRate >= 50 ? 'text-green-500' : 'text-red-500'}`}>
            {stats.winRate}%
          </div>
        </div>
        <div className="p-4 bg-gray-800 border border-gray-700 rounded">
          <div className="text-xs text-gray-400 uppercase mb-2">Trades</div>
          <div className="text-2xl font-bold text-white">{stats.totalTrades}</div>
        </div>
      </div>

      {/* Open Positions */}
      <div className="border border-gray-700 rounded-lg p-6 bg-slate-950">
        <h3 className="text-lg font-semibold text-white m-0 mb-4 flex items-center gap-2">📊 Open Positions</h3>
        {positions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-700">
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Symbol</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Side</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Entry</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Size</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">P&L</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((pos, idx) => (
                  <tr key={idx} className="border-b border-gray-700 last:border-b-0">
                    <td className="px-3 py-3 text-sm font-semibold text-white">{pos.symbol}</td>
                    <td className={`px-3 py-3 text-sm font-semibold ${pos.side === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>
                      {pos.side}
                    </td>\n                    <td className="px-3 py-3 text-sm text-gray-300">${pos.entry}</td>
                    <td className="px-3 py-3 text-sm text-gray-300">{pos.size}</td>
                    <td className={`px-3 py-3 text-sm font-semibold ${parseFloat(pos.unrealized) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {pos.unrealized}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 italic\">No open positions</div>
        )}
      </div>

      {/* Trade History */}
      <div className="border border-gray-700 rounded-lg p-6 bg-slate-950">
        <h3 className="text-lg font-semibold text-white m-0 mb-4 flex items-center gap-2">📜 Trade History</h3>
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-700">
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Symbol</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Side</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Entry</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Size</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-400 uppercase">Time</th>
                </tr>
              </thead>
              <tbody>
                {history.map((trade, idx) => (
                  <tr key={idx} className="border-b border-gray-700 last:border-b-0">
                    <td className="px-3 py-3 text-sm font-semibold text-white">{trade.symbol}</td>
                    <td className={`px-3 py-3 text-sm font-semibold ${trade.side === 'BUY' ? 'text-green-500' : 'text-red-500'}`}>
                      {trade.side}
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-300">{trade.entry}</td>
                    <td className="px-3 py-3 text-sm text-gray-300">{trade.size}</td>
                    <td className="px-3 py-3 text-sm text-gray-300">{trade.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 italic">No trade history</div>
        )}
      </div>
    </div>
  );
}
