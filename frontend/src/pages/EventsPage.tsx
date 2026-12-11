import { useCallback, useEffect, useState } from 'react';
import { eventsApi } from '../api/client';
import { EventCard } from '../components/EventCard';
import { EventItem } from '../types';

const CATEGORIES = ['Concert', 'Conference', 'Sports', 'Theatre'];

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasFilters = Boolean(
    name || venue || category || from || to || minPrice || maxPrice
  );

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
            minPrice,
            maxPrice,
          })
        : await eventsApi.list();
      setEvents(res.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [hasFilters, name, venue, category, from, to, minPrice, maxPrice]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const clearFilters = () => {
    setName('');
    setVenue('');
    setCategory('');
    setFrom('');
    setTo('');
    setMinPrice('');
    setMaxPrice('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Upcoming Events
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Discover live concerts, conferences, sports, and theatre near you.
            </p>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
            >
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Search by name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            placeholder="Search by venue..."
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min $"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max $"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <label className="text-xs font-medium text-slate-500">From</label>
            <input
              type="date"
              aria-label="From date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <label className="text-xs font-medium text-slate-500">To</label>
            <input
              type="date"
              aria-label="To date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm transition focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      {loading && events.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading events...
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No upcoming events match your search.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onUpdated={loadEvents} />
          ))}
        </div>
      )}
    </div>
  );
}
