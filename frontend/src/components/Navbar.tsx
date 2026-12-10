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
    <header className="bg-slate-900 text-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold tracking-tight text-indigo-400">
          EventPass
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium">
          <Link to="/" className="hover:text-indigo-300">
            Events
          </Link>
          {user && (
            <Link to="/bookings" className="hover:text-indigo-300">
              My Bookings
            </Link>
          )}
          {user?.role === 'ADMIN' && (
            <Link to="/events/new" className="hover:text-indigo-300">
              Create Event
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-3">
              <span className="rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-200">
                {user.name} ({user.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="hover:text-indigo-300">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold hover:bg-indigo-500"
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
