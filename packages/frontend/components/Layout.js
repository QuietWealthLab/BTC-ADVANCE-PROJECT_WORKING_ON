import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at top, rgba(14,240,177,0.14), transparent 55%), radial-gradient(circle at bottom, rgba(100,217,255,0.12), transparent 55%), linear-gradient(180deg, #070a11 0%, #050610 55%, #03040b 100%)' }}>
      <header style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)' }}>
        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1200, margin: '0 auto' }}>
          <Link href="/dashboard" style={{ color: '#fff', fontWeight: 700, fontSize: '1.2rem', textDecoration: 'none' }}>
            BTC Advance
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <Link
              href="/dashboard"
              style={{ color: 'rgba(242,245,255,0.85)', fontWeight: 500, textDecoration: 'none' }}
            >
              Dashboard
            </Link>
            <Link
              href="/settings"
              style={{ color: 'rgba(242,245,255,0.85)', fontWeight: 500, textDecoration: 'none' }}
            >
              Settings
            </Link>

            {user ? (
              <>
                <span style={{ color: 'rgba(242,245,255,0.75)', fontSize: '0.9rem' }}>Signed in as {user.username}</span>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: 999,
                    border: '1px solid rgba(255,255,255,0.18)',
                    background: 'rgba(255,255,255,0.05)',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link href="/login" style={{ color: '#fff', textDecoration: 'none', fontWeight: 600 }}>
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main style={{ maxWidth: 1200, margin: '2rem auto', padding: '0 1.25rem' }}>{children}</main>

      <footer style={{ padding: '2rem 1.25rem', textAlign: 'center', color: 'rgba(242,245,255,0.6)', fontSize: '0.9rem' }}>
        © {new Date().getFullYear()} BTC Advance – built with Next.js & Node
      </footer>
    </div>
  );
}
