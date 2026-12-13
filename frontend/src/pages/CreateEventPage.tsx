import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold text-slate-900">
          Admin — Create Event
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Publish a new upcoming event for ticket bookings.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="eventCode"
                className="block text-sm font-medium text-slate-700"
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="category"
                className="block text-sm font-medium text-slate-700"
              >
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="venue"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="dateTime"
              className="block text-sm font-medium text-slate-700"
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
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ticketPrice"
                className="block text-sm font-medium text-slate-700"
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="seatsAvailable"
                className="block text-sm font-medium text-slate-700"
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
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {submitting ? 'Creating Event...' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  );
}
