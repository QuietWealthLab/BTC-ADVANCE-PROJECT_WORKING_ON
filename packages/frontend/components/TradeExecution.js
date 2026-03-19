import { useState } from 'react';
import { api } from '../lib/api';

export default function TradeExecution() {
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [side, setSide] = useState('BUY');
  const [size, setSize] = useState(0.01);
  const [tp, setTp] = useState('');
  const [sl, setSl] = useState('');
  const [status, setStatus] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ type: 'loading', message: 'Submitting order…' });

    try {
      const res = await api.post('/api/execute', { symbol, side, size, tp: tp ? Number(tp) : null, sl: sl ? Number(sl) : null });
      setStatus({ type: 'success', message: `Order submitted (${res.data.trade.side} ${res.data.trade.size} ${res.data.trade.symbol})` });
    } catch (error) {
      setStatus({ type: 'error', message: error.response?.data?.error || 'Submission failed' });
      console.error(error);
    }
  };

  return (
    <section style={{ marginBottom: '2.5rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Execute Trade</h2>
      <form
        onSubmit={submit}
        style={{
          display: 'grid',
          gap: '1rem',
          padding: '1.75rem',
          borderRadius: 18,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <label style={{ flex: '1 1 200px' }}>
            Symbol
            <input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              style={{
                width: '100%',
                marginTop: '0.35rem',
                padding: '0.6rem 0.8rem',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(0,0,0,0.25)',
                color: '#fff',
              }}
            />
          </label>

          <label style={{ flex: '1 1 200px' }}>
            Side
            <select
              value={side}
              onChange={(e) => setSide(e.target.value)}
              style={{
                width: '100%',
                marginTop: '0.35rem',
                padding: '0.6rem 0.8rem',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(0,0,0,0.25)',
                color: '#fff',
              }}
            >
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
          </label>

          <label style={{ flex: '1 1 200px' }}>
            Size
            <input
              type="number"
              step="0.001"
              min="0"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              style={{
                width: '100%',
                marginTop: '0.35rem',
                padding: '0.6rem 0.8rem',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(0,0,0,0.25)',
                color: '#fff',
              }}
            />
          </label>
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <label style={{ flex: '1 1 200px' }}>
            Take Profit (optional)
            <input
              type="number"
              step="0.01"
              min="0"
              value={tp}
              onChange={(e) => setTp(e.target.value)}
              placeholder="e.g. 45000"
              style={{
                width: '100%',
                marginTop: '0.35rem',
                padding: '0.6rem 0.8rem',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(0,0,0,0.25)',
                color: '#fff',
              }}
            />
          </label>

          <label style={{ flex: '1 1 200px' }}>
            Stop Loss (optional)
            <input
              type="number"
              step="0.01"
              min="0"
              value={sl}
              onChange={(e) => setSl(e.target.value)}
              placeholder="e.g. 42000"
              style={{
                width: '100%',
                marginTop: '0.35rem',
                padding: '0.6rem 0.8rem',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.14)',
                background: 'rgba(0,0,0,0.25)',
                color: '#fff',
              }}
            />
          </label>
        </div>

        <button
          type="submit"
          style={{
            padding: '0.9rem 1.25rem',
            borderRadius: 999,
            border: 'none',
            background: 'linear-gradient(135deg, #0ef0b1, #64d9ff)',
            color: '#01080a',
            fontWeight: 700,
            cursor: 'pointer',
            width: 'max-content',
          }}
        >
          Send order
        </button>

        {status && (
          <div
            style={{
              marginTop: '0.5rem',
              color: status.type === 'error' ? '#ff6392' : '#3ade8b',
            }}
          >
            {status.message}
          </div>
        )}
      </form>
    </section>
  );
}
