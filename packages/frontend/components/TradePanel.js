import { useState, useEffect } from 'react';
import axios from 'axios';

export default function TradePanel() {
  const [ticker, setTicker] = useState(null);
  const [formData, setFormData] = useState({ price: '', quantity: '' });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadTicker = async () => {
      try {
        const res = await axios.get('http://localhost:4000/api/market');
        setTicker(res.data);
      } catch (error) {
        console.error('Failed to load ticker:', error);
      }
    };

    loadTicker();
    const interval = setInterval(loadTicker, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const placeOrder = async (side) => {
    if (!formData.price || !formData.quantity) {
      setMessage({ type: 'error', text: 'Please fill in all fields' });
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:4000/api/order', {
        symbol: 'BTCUSDT',
        side: side,
        price: parseFloat(formData.price),
        qty: parseFloat(formData.quantity)
      });

      setMessage({ type: 'success', text: `${side} order placed successfully!` });
      setFormData({ price: '', quantity: '' });

      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to place order' });
    } finally {
      setLoading(false);
    }
  };

  if (!ticker) return <div className="p-4 text-gray-400">Loading...</div>;

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Price Header */}
      <div className="text-center p-4 bg-gray-800 rounded-lg border border-gray-700">
        <p className="text-3xl font-bold text-white m-0">{ticker.price}</p>
        <p className={`text-sm mt-2 ${ticker.change < 0 ? 'text-red-500' : 'text-green-500'}`}>
          {ticker.change} in 24h
        </p>
      </div>

      {/* Market Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-gray-800 rounded text-center border border-gray-700">
          <div className="text-xs text-gray-400 mb-1">24H HIGH</div>
          <div className="text-sm font-semibold text-white">${ticker.high24h?.toLocaleString() || '—'}</div>
        </div>
        <div className="p-3 bg-gray-800 rounded text-center border border-gray-700">
          <div className="text-xs text-gray-400 mb-1">24H LOW</div>
          <div className="text-sm font-semibold text-white">${ticker.low24h?.toLocaleString() || '—'}</div>
        </div>
        <div className="col-span-2 p-3 bg-gray-800 rounded text-center border border-gray-700">
          <div className="text-xs text-gray-400 mb-1">24H VOLUME</div>
          <div className="text-sm font-semibold text-white">{ticker.volume24h || '—'}</div>
        </div>
      </div>

      {/* Trade Form */}
      <div className="flex-1 flex flex-col gap-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
        <div className="flex flex-col gap-2">
          <label htmlFor="price" className="text-sm font-medium text-gray-300">Price (USDT)</label>
          <input
            id="price"
            type="number"
            name="price"
            placeholder={ticker.price?.toString()}
            value={formData.price}
            onChange={handleInputChange}
            className="px-3 py-2 bg-slate-900 border border-gray-600 rounded text-white font-mono text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-10"
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="quantity" className="text-sm font-medium text-gray-300">Quantity (BTC)</label>
          <input
            id="quantity"
            type="number"
            name="quantity"
            placeholder="0.01"
            step="0.01"
            value={formData.quantity}
            onChange={handleInputChange}
            className="px-3 py-2 bg-slate-900 border border-gray-600 rounded text-white font-mono text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-10"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            className="px-3 py-2 bg-green-600 text-slate-900 rounded font-semibold text-sm hover:bg-green-700 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all"
            onClick={() => placeOrder('BUY')}
            disabled={loading}
          >
            📈 BUY
          </button>
          <button
            className="px-3 py-2 bg-red-600 text-white rounded font-semibold text-sm hover:bg-red-700 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all"
            onClick={() => placeOrder('SELL')}
            disabled={loading}
          >
            📉 SELL
          </button>
        </div>

        {message && (
          <div className={`px-3 py-2 rounded text-sm text-center ${
            message.type === 'success' 
              ? 'bg-green-500 bg-opacity-20 text-green-400 border border-green-500 border-opacity-30'
              : 'bg-red-500 bg-opacity-20 text-red-400 border border-red-500 border-opacity-30'
          }`}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
