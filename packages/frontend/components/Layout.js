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
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900">
      <header className="border-b border-white border-opacity-12 backdrop-blur-md">
        <nav className="flex items-center justify-between max-w-6xl mx-auto px-5 py-4">
          <Link href="/dashboard" className="text-white font-bold text-xl no-underline">
            BTC Advance
          </Link>

          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="text-white/85 font-medium no-underline hover:text-white transition">
              Dashboard
            </Link>
            <Link href="/settings" className="text-white/85 font-medium no-underline hover:text-white transition">
              Settings
            </Link>

            {user ? (
              <>
                <span className="text-white/75 text-sm">Signed in as {user.username}</span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full border border-white border-opacity-20 bg-white bg-opacity-5 text-white cursor-pointer hover:bg-opacity-10 transition"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link href="/login" className="text-white no-underline font-semibold hover:text-gray-200 transition">
                Sign in
              </Link>
            )}
          </div>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto my-8 px-5">{children}</main>

      <footer className="py-8 px-5 text-center text-white/60 text-sm">
        © {new Date().getFullYear()} BTC Advance – built with Next.js & Node
      </footer>
    </div>
  );
}
