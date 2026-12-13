import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarPlus } from 'lucide-react';
import { eventsApi } from '../api/client';

const CATEGORIES = ['Concert', 'Conference', 'Sports', 'Theatre'];

function getNowLocal(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export function CreateEventPage() {
  const navigate = useNavigate();
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('Concert');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isPastDate = Boolean(dateTime && new Date(dateTime) <= new Date());
  const isInvalidPrice = Boolean(ticketPrice && Number(ticketPrice) < 0);
  const isInvalidSeats = Boolean(
    seatsAvailable &&
      (!Number.isInteger(Number(seatsAvailable)) || Number(seatsAvailable) < 1)
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (new Date(dateTime) <= new Date()) {
      setError('Event date must be in future');
      return;
    }

    setSubmitting(true);

    try {
      await eventsApi.create({
        eventCode,
        name,
        venue,
        category,
        dateTime: new Date(dateTime).toISOString(),
        ticketPrice: Number(ticketPrice),
        seatsAvailable: Number(seatsAvailable),
      });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-2xl border border-[#E2E8F0] bg-white/90 p-8 shadow-glass backdrop-blur-md"
      >
        <div className="mb-6 flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#4F46E5]/10 text-[#4F46E5]">
            <CalendarPlus className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
              Admin — Create Event
            </h1>
            <p className="text-sm text-slate-500">
              Publish a new upcoming event for ticket bookings.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#EF4444]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="eventCode"
                className="block text-sm font-semibold text-slate-700"
              >
                Event Code
              </label>
              <input
                id="eventCode"
                type="text"
                required
                placeholder="EVT-2026"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-sm font-semibold text-slate-700"
              >
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-[#4F46E5] focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="name"
                className="block text-sm font-semibold text-slate-700"
              >
                Event Name
              </label>
              <input
                id="name"
                type="text"
                required
                placeholder="Summer Music Festival"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="venue"
                className="block text-sm font-semibold text-slate-700"
              >
                Venue
              </label>
              <input
                id="venue"
                type="text"
                required
                placeholder="Grand Arena"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-[#4F46E5] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="dateTime"
                className="block text-sm font-semibold text-slate-700"
              >
                Date &amp; Time
              </label>
              <input
                id="dateTime"
                type="datetime-local"
                required
                min={getNowLocal()}
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm shadow-sm focus:outline-none ${
                  isPastDate
                    ? 'border-[#EF4444] focus:border-[#EF4444]'
                    : 'border-[#E2E8F0] focus:border-[#4F46E5]'
                }`}
              />
              {isPastDate && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">
                  Event date must be in future
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ticketPrice"
                className="block text-sm font-semibold text-slate-700"
              >
                Ticket Price ($)
              </label>
              <input
                id="ticketPrice"
                type="number"
                min={0}
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm tabular-nums shadow-sm focus:border-[#4F46E5] focus:outline-none"
              />
              {isInvalidPrice && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">
                  Price must be 0 or greater
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="seatsAvailable"
                className="block text-sm font-semibold text-slate-700"
              >
                Seats Available
              </label>
              <input
                id="seatsAvailable"
                type="number"
                min={1}
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm tabular-nums shadow-sm focus:border-[#4F46E5] focus:outline-none"
              />
              {isInvalidSeats && (
                <p className="mt-1 text-xs font-medium text-[#EF4444]">
                  Seats must be an integer &gt;= 1
                </p>
              )}
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={submitting || isPastDate || isInvalidPrice || isInvalidSeats}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#4F46E5] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Creating Event...' : 'Create Event'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
