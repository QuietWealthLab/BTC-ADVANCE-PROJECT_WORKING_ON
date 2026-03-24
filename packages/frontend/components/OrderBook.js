import { useEffect, useState } from 'react';
import axios from 'axios';

export default function OrderBook() {
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrderBook = async () => {
      try {
        const res = await axios.get('http://localhost:4000/api/market');
        setOrderBook(res.data);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load orderbook:', error);
      }
    };

    loadOrderBook();
    const interval = setInterval(loadOrderBook, 2000);

    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="p-4 text-gray-400">Loading orderbook...</div>;

  return (
    <div className="flex flex-col h-full gap-2">
      {/* Asks */}
      <div className="flex-1 border border-gray-700 rounded-lg p-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="m-0 text-sm font-semibold text-red-500">Asks</h3>
          <span className="text-xs text-gray-500">Red = Sell Pressure</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-gray-400 mb-2 pb-2 border-b border-gray-700">
          <span>Price</span>
          <span>Size</span>
        </div>
        {orderBook.asks?.map((ask, idx) => (
          <div key={idx} className="grid grid-cols-2 text-sm p-2 rounded mb-px text-red-500 bg-red-500 bg-opacity-10">
            <span className="font-medium">${ask.price?.toLocaleString() || '—'}</span>
            <span className="text-right text-xs opacity-80">{ask.size?.toFixed(2)} BTC</span>
          </div>
        ))}
      </div>

      {/* Spread */}
      <div className="p-3 bg-gray-800 rounded text-center text-xs text-gray-400 border border-gray-700">
        Spread: ${(orderBook.asks?.[0]?.price - orderBook.bids?.[0]?.price).toFixed(2) || '—'}
      </div>

      {/* Bids */}
      <div className="flex-1 border border-gray-700 rounded-lg p-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="m-0 text-sm font-semibold text-green-500">Bids</h3>
          <span className="text-xs text-gray-500">Green = Buy Pressure</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-gray-400 mb-2 pb-2 border-b border-gray-700">
          <span>Price</span>
          <span>Size</span>
        </div>
        {orderBook.bids?.map((bid, idx) => (
          <div key={idx} className="grid grid-cols-2 text-sm p-2 rounded mb-px text-green-500 bg-green-500 bg-opacity-10">
            <span className="font-medium">${bid.price?.toLocaleString() || '—'}</span>
            <span className="text-right text-xs opacity-80">{bid.size?.toFixed(2)} BTC</span>
          </div>
        ))}
      </div>
    </div>
  );
}
