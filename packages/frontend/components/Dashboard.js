import { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const Dashboard = () => {
  const [data, setData] = useState({
    price: 0,
    aiPrediction: { direction: '', confidence: 0 },
    trades: [],
    performance: {},
  });

  const fetchData = async () => {
    try {
      const [statusRes, tradesRes, perfRes] = await Promise.all([
        axios.get('http://localhost:3001/api/status'),
        axios.get('http://localhost:3001/api/trades'),
        axios.get('http://localhost:3001/api/performance'),
      ]);
      setData({
        price: 50000, // Placeholder
        aiPrediction: { direction: 'BUY', confidence: 0.85 }, // Placeholder
        trades: tradesRes.data.trades,
        performance: perfRes.data.performance,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <h2>Live BTC Price: ${data.price}</h2>
      <h3>AI Prediction: {data.aiPrediction.direction} ({(data.aiPrediction.confidence * 100).toFixed(2)}%)</h3>
      
      <h4>Active Trades</h4>
      <ul>
        {data.trades.map((trade, idx) => (
          <li key={idx}>{trade.direction} - {trade.size} BTC</li>
        ))}
      </ul>
      
      <h4>Daily Performance</h4>
      <p>Win Rate: {data.performance.winRate}%</p>
      <p>Profit: ${data.performance.profit}</p>
      
      {/* Placeholder chart */}
      <LineChart width={600} height={300} data={[]}>
        <Line type="monotone" dataKey="price" stroke="#8884d8" />
      </LineChart>
    </div>
  );
};

export default Dashboard;