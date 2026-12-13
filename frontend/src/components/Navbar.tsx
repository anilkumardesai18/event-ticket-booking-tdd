import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Events', visible: true },
    { to: '/bookings', label: 'My Bookings', visible: Boolean(user) },
    { to: '/events/new', label: 'Admin', visible: user?.role === 'ADMIN' },
  ].filter((item) => item.visible);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0F172A]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white transition hover:opacity-90"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#3B82F6] text-sm font-black text-white shadow-md">
            <Ticket className="h-4 w-4" />
          </span>
          <span>TicketHub</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1 rounded-full bg-slate-900/90 p-1 ring-1 ring-slate-800">
            {navItems.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#4F46E5] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {user ? (
            <div className="flex items-center gap-3 border-l border-slate-800 pl-3 sm:pl-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300 ring-1 ring-indigo-500/40">
                  {initials || 'U'}
                </span>
                <div className="hidden flex-col sm:flex">
                  <span className="text-xs font-semibold leading-tight text-slate-100">
                    {user.name}
                  </span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    user.role === 'ADMIN'
                      ? 'bg-[#4F46E5]/30 text-indigo-200 ring-1 ring-indigo-400/40'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF4444]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#EF4444]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-slate-800 pl-3 sm:pl-4">
              <Link
                to="/login"
                className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white sm:text-sm"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#4F46E5] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4338CA] sm:text-sm"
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
