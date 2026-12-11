import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950 text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-white transition hover:text-indigo-300"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-black text-white shadow-sm">
            T
          </span>
          <span>TicketHub</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium sm:gap-6">
          <Link to="/" className="text-slate-300 transition hover:text-white">
            Events
          </Link>
          {user && (
            <Link to="/bookings" className="text-slate-300 transition hover:text-white">
              My Bookings
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link
              to="/events/new"
              className="rounded-md bg-indigo-500/20 px-2.5 py-1 text-indigo-300 transition hover:bg-indigo-500/30 hover:text-white"
            >
              Admin
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-200">{user.name}</span>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-300">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
              <Link to="/login" className="text-slate-300 transition hover:text-white">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
