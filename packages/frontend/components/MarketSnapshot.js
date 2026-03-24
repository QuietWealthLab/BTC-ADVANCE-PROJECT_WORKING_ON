import { useEffect, useState, useRef } from 'react';
import { api } from '../lib/api';
import { createChart } from 'lightweight-charts';
import { useWS } from '../context/WSContext';

export default function MarketSnapshot() {
  const [snapshot, setSnapshot] = useState({});
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const { marketData } = useWS();

  const load = async () => {
    try {
      const res = await api.get('/api/market');
      setSnapshot(res.data);
    } catch (error) {
      console.error('Failed to load market data', error);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 60000); // Less frequent polling since we have WS
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (marketData) {
      setSnapshot(prev => ({ ...prev, ...marketData }));
    }
  }, [marketData]);

  useEffect(() => {
    if (chartContainerRef.current && snapshot.candles && !chartRef.current) {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { color: 'rgba(0,0,0,0.8)' },
          textColor: '#d1d4dc',
        },
        grid: {
          vertLines: { color: 'rgba(255,255,255,0.1)' },
          horzLines: { color: 'rgba(255,255,255,0.1)' },
        },
        width: chartContainerRef.current.clientWidth,
        height: 220,
      });

      const candlestickSeries = chart.addCandlestickSeries({
        upColor: '#3ade8b',
        downColor: '#ff6392',
        borderVisible: false,
        wickUpColor: '#3ade8b',
        wickDownColor: '#ff6392',
      });

      candlestickSeries.setData(snapshot.candles);
      chartRef.current = chart;
    } else if (chartRef.current && snapshot.candles) {
      const candlestickSeries = chartRef.current.timeScale();
      // Update the chart with new data
      chartRef.current.removeSeries(chartRef.current.series()[0]);
      const newSeries = chartRef.current.addCandlestickSeries({
        upColor: '#3ade8b',
        downColor: '#ff6392',
        borderVisible: false,
        wickUpColor: '#3ade8b',
        wickDownColor: '#ff6392',
      });
      newSeries.setData(snapshot.candles);
    }

    return () => {
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [snapshot.candles]);

  return (
    <section className="mb-10">
      <div className="grid gap-4 grid-cols-1">
        <div className="p-7 rounded-2xl bg-white bg-opacity-6 border border-white border-opacity-12 shadow-2xl">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h2 className="m-0 text-2xl font-semibold">Live market snapshot</h2>
              <p className="mt-2 text-gray-400">BTC/USDT · Updated every 15s</p>
            </div>
            <span className="px-3 py-2 rounded-full bg-white bg-opacity-8 text-white/90 text-sm">
              {snapshot.signal ?? '—'}
            </span>
          </div>

          <div className="flex gap-6 mt-5 flex-wrap">
            <div>
              <div className="text-gray-400 text-sm">Price</div>
              <div className="text-4xl font-bold">
                {snapshot.price ? `$${snapshot.price.toLocaleString()}` : '—'}
              </div>
            </div>
            <div>
              <div className="text-gray-400 text-sm">24h change</div>
              <div className={`text-2xl font-bold ${snapshot.change?.startsWith('-') ? 'text-red-500' : 'text-green-500'}`}>
                {snapshot.change ?? '—'}
              </div>
            </div>
            <div>
              <div className="text-gray-400 text-sm">RSI</div>
              <div className="text-2xl font-bold">{snapshot.indicators?.rsi?.toFixed(0) ?? '—'}</div>
            </div>
            <div>
              <div className="text-gray-400 text-sm">EMA 9</div>
              <div className="text-2xl font-bold">{snapshot.indicators?.ema9?.toFixed(0) ?? '—'}</div>
            </div>
          </div>

          <div className="mt-7 h-56" ref={chartContainerRef}></div>
        </div>
      </div>
    </section>
  );
}
