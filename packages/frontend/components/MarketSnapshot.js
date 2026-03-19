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
    <section style={{ marginBottom: '2.5rem' }}>
      <div
        style={{
          display: 'grid',
          gap: '1rem',
          gridTemplateColumns: '1fr',
        }}
      >
        <div
          style={{
            padding: '1.75rem',
            borderRadius: 18,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.4rem' }}>Live market snapshot</h2>
              <p style={{ margin: '0.5rem 0 0', color: 'rgba(242,245,255,0.7)' }}>BTC/USDT · Updated every 15s</p>
            </div>
            <span
              style={{
                padding: '0.4rem 0.8rem',
                borderRadius: 999,
                background: 'rgba(255,255,255,0.08)',
                color: 'rgba(255,255,255,0.9)',
                fontSize: '0.85rem',
              }}
            >
              {snapshot.signal ?? '—'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ color: 'rgba(242,245,255,0.7)', fontSize: '0.9rem' }}>Price</div>
              <div style={{ fontSize: '2rem', fontWeight: 700 }}>
                {snapshot.price ? `$${snapshot.price.toLocaleString()}` : '—'}
              </div>
            </div>
            <div>
              <div style={{ color: 'rgba(242,245,255,0.7)', fontSize: '0.9rem' }}>24h change</div>
              <div
                style={{
                  fontSize: '1.4rem',
                  fontWeight: 700,
                  color: snapshot.change?.startsWith('-') ? '#ff6392' : '#3ade8b',
                }}
              >
                {snapshot.change ?? '—'}
              </div>
            </div>
            <div>
              <div style={{ color: 'rgba(242,245,255,0.7)', fontSize: '0.9rem' }}>RSI</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{snapshot.indicators?.rsi?.toFixed(0) ?? '—'}</div>
            </div>
            <div>
              <div style={{ color: 'rgba(242,245,255,0.7)', fontSize: '0.9rem' }}>EMA 9</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{snapshot.indicators?.ema9?.toFixed(0) ?? '—'}</div>
            </div>
          </div>

          <div style={{ marginTop: '1.75rem', height: 220 }} ref={chartContainerRef}></div>
        </div>
      </div>
    </section>
  );
}
