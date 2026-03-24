import { useEffect, useRef, useState } from 'react';
import { createChart } from 'lightweight-charts';
import axios from 'axios';

export default function TradingChart() {
  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create chart
    const chart = createChart(containerRef.current, {
      width: containerRef.current.clientWidth,
      height: 500,
      layout: {
        background: { color: '#0b0f19' },
        textColor: '#d1d5db',
        fontSize: 12,
        fontFamily: 'Inter, system-ui, sans-serif',
      },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: true,
      },
      localization: {
        priceFormatter: (price) => `$${price.toFixed(2)}`,
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderVisible: false,
      wickUpColor: '#22c55e',
      wickDownColor: '#ef4444',
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    // Fetch candle data
    const loadCandles = async () => {
      try {
        const res = await axios.get('http://localhost:4000/api/market');
        candleSeries.setData(res.data.chart?.values || []);
        chart.timeScale().fitContent();
      } catch (error) {
        console.error('Failed to load candles:', error);
      }
    };

    loadCandles();

    // Refresh candles every 10 seconds
    const interval = setInterval(loadCandles, 10000);

    // Handle window resize
    const handleResize = () => {
      if (containerRef.current && chart) {
        chart.applyOptions({
          width: containerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(interval);
      chart.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full border border-gray-700 rounded-lg overflow-hidden"
      style={{ height: '500px' }}
    />
  );
}
