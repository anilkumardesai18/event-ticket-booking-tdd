import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, MapPin, Search, Sparkles, X } from 'lucide-react';
import { eventsApi } from '../api/client';
import { EventCard } from '../components/EventCard';
import { EventItem } from '../types';

const CATEGORIES = ['All', 'Concert', 'Conference', 'Sports', 'Theatre'];

const gridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [maxPrice, setMaxPrice] = useState('500');
  const [priceFilterActive, setPriceFilterActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const hasFilters = Boolean(
    name || venue || category || from || to || priceFilterActive
  );

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = hasFilters
        ? await eventsApi.search({
            name,
            venue,
            category,
            from: from ? new Date(from).toISOString() : undefined,
            to: to ? new Date(to).toISOString() : undefined,
            maxPrice: priceFilterActive ? maxPrice : undefined,
          })
        : await eventsApi.list();
      setEvents(res.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [hasFilters, name, venue, category, from, to, maxPrice, priceFilterActive]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const clearFilters = () => {
    setName('');
    setVenue('');
    setCategory('');
    setFrom('');
    setTo('');
    setMaxPrice('500');
    setPriceFilterActive(false);
  };

  return (
    <div>
      {/* Dark Hero */}
      <section className="relative overflow-hidden bg-[#0F172A] pb-20 pt-12 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 70% at 50% 0%, rgba(79,70,229,0.28), transparent 70%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-white/15 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>Bengaluru • Live Experiences</span>
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Discover Live Events Near You
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Curated concerts, tech conferences, sports fixtures, and theatre in Bengaluru — book verified seats instantaneously.
          </p>
        </div>
      </section>

      {/* Floating Glass Filter Bar */}
      <div className="relative z-20 mx-auto -mt-8 max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white/85 p-5 shadow-glass backdrop-blur-[16px]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => {
                const value = cat === 'All' ? '' : cat;
                const active = category === value;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
              >
                <X className="h-3.5 w-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#0F172A] transition focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by venue..."
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#0F172A] transition focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div className="relative flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="date"
                aria-label="From date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] transition focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div className="relative flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="date"
                aria-label="To date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#0F172A] transition focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-center rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                <span>Max Price</span>
                <span className="text-[#4F46E5] tabular-nums">
                  {priceFilterActive ? `$${maxPrice}` : 'Any'}
                </span>
              </div>
              <input
                type="range"
                aria-label="Max price"
                min={0}
                max={500}
                step={10}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPriceFilterActive(true);
                }}
                className="mt-1 h-1.5 w-full cursor-pointer accent-[#4F46E5]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#EF4444]"
          >
            {error}
          </div>
        )}

        {loading && events.length === 0 ? (
          <div className="py-12 text-center text-sm font-medium text-slate-500">
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-12 text-center text-sm text-slate-500">
            No upcoming events match your search.
          </div>
        ) : (
          <motion.div
            variants={gridVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onUpdated={loadEvents}
                onToast={showToast}
              />
            ))}
          </motion.div>
        )}
      </div>

      {/* Spring Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className={`fixed bottom-6 right-6 z-50 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${
              toast.type === 'error'
                ? 'border border-red-200 bg-[#FEF2F2] text-[#EF4444]'
                : 'border border-emerald-200 bg-[#ECFDF5] text-[#10B981]'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
