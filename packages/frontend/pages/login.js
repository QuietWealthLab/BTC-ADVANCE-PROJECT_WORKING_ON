import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, loading } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard');
    }
  }, [user, loading, router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    try {
      await login(username, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div
      style={{
        maxWidth: 420,
        margin: '3rem auto',
        padding: '2rem',
        borderRadius: 18,
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 18px 40px rgba(0,0,0,0.35)',
      }}
    >
      <h1 style={{ margin: 0, marginBottom: '1rem', fontSize: '1.8rem' }}>Sign in</h1>
      <p style={{ margin: 0, marginBottom: '1.5rem', color: 'rgba(242,245,255,0.7)' }}>
        Use the demo credentials to access the dashboard.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          Username
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{
              padding: '0.7rem 0.9rem',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(0,0,0,0.25)',
              color: '#fff',
            }}
          />
        </label>
        <label style={{ display: 'grid', gap: '0.35rem' }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: '0.7rem 0.9rem',
              borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(0,0,0,0.25)',
              color: '#fff',
            }}
          />
        </label>

        {error && (
          <div style={{ color: '#ff6392', fontWeight: 600 }}>{error}</div>
        )}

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
          Sign in
        </button>
      </form>
    </div>
  );
}
