import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [settings, setSettings] = useState({ apiKey: '', apiSecret: '' });
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/api/settings');
        setSettings(res.data.settings);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setStatus({ type: 'loading', message: 'Saving…' });
    try {
      await api.post('/api/settings', settings);
      setStatus({ type: 'success', message: 'Settings saved.' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Could not save settings.' });
    }
  };

  return (
    <div>
      <header style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: 0, fontSize: '2.2rem' }}>Settings</h1>
        <p style={{ marginTop: '0.5rem', color: 'rgba(242,245,255,0.7)' }}>
          Optional: configure API credentials for broker/exchange order execution.
        </p>
      </header>

      <form
        onSubmit={save}
        style={{
          padding: '1.75rem',
          borderRadius: 18,
          background: 'rgba(255,255,255,0.06)',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
          maxWidth: 600,
        }}
      >
        <label style={{ display: 'grid', gap: '0.4rem', marginBottom: '1rem' }}>
          Bybit API Key
          <input
            value={settings.apiKey}
            onChange={(e) => setSettings((prev) => ({ ...prev, apiKey: e.target.value }))}
            style={{
              width: '100%',
              padding: '0.7rem 0.9rem',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(0,0,0,0.25)',
              color: '#fff',
            }}
          />
        </label>

        <label style={{ display: 'grid', gap: '0.4rem', marginBottom: '1rem' }}>
          Bybit API Secret
          <input
            value={settings.apiSecret}
            onChange={(e) => setSettings((prev) => ({ ...prev, apiSecret: e.target.value }))}
            style={{
              width: '100%',
              padding: '0.7rem 0.9rem',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(0,0,0,0.25)',
              color: '#fff',
            }}
          />
        </label>

        <button
          type="submit"
          style={{
            padding: '0.85rem 1.25rem',
            borderRadius: 999,
            border: 'none',
            background: 'linear-gradient(135deg, #0ef0b1, #64d9ff)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Save settings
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
    </div>
  );
}
