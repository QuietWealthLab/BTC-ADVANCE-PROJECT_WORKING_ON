import { useEffect, useState } from 'react';
import { api } from '../lib/api';

export default function TradeHistory() {
  const [orders, setOrders] = useState([]);

  const load = async () => {
    try {
      const res = await api.get('/api/orders');
      setOrders(res.data.orders);
    } catch (error) {
      console.error('Failed to load orders', error);
    }
  };

  const cancelOrder = async (orderId) => {
    try {
      await api.post(`/api/orders/${orderId}/cancel`);
      load(); // Reload orders
    } catch (error) {
      console.error('Failed to cancel order', error);
    }
  };

  useEffect(() => {
    load();
    const id = setInterval(load, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <section style={{ marginBottom: '2.5rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>Order History</h2>
      <div
        style={{
          borderRadius: 16,
          border: '1px solid rgba(255,255,255,0.12)',
          background: 'rgba(255,255,255,0.04)',
          overflow: 'hidden',
        }}
      >
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', color: 'rgba(242,245,255,0.7)' }}>
              <th style={{ padding: '0.85rem 1rem' }}>Time</th>
              <th style={{ padding: '0.85rem 1rem' }}>Symbol</th>
              <th style={{ padding: '0.85rem 1rem' }}>Side</th>
              <th style={{ padding: '0.85rem 1rem' }}>Size</th>
              <th style={{ padding: '0.85rem 1rem' }}>Entry</th>
              <th style={{ padding: '0.85rem 1rem' }}>TP</th>
              <th style={{ padding: '0.85rem 1rem' }}>SL</th>
              <th style={{ padding: '0.85rem 1rem' }}>Status</th>
              <th style={{ padding: '0.85rem 1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '1rem', textAlign: 'center', opacity: 0.7 }}>
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <td style={{ padding: '0.85rem 1rem' }}>{new Date(order.time).toLocaleTimeString()}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{order.symbol}</td>
                  <td style={{ padding: '0.85rem 1rem', color: order.side === 'BUY' ? '#3ade8b' : '#ff6392' }}>
                    {order.side}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{order.size}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>${order.entry}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{order.tp ? `$${order.tp}` : '—'}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{order.sl ? `$${order.sl}` : '—'}</td>
                  <td style={{ padding: '0.85rem 1rem', textTransform: 'capitalize' }}>{order.status}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    {order.status === 'open' && (
                      <button
                        onClick={() => cancelOrder(order.id)}
                        style={{
                          padding: '0.4rem 0.8rem',
                          borderRadius: 8,
                          border: 'none',
                          background: '#ff6392',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
