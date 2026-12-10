import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventsApi } from '../api/client';

export function CreateEventPage() {
  const navigate = useNavigate();
  const [eventCode, setEventCode] = useState('');
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [ticketPrice, setTicketPrice] = useState('');
  const [seatsAvailable, setSeatsAvailable] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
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
    <div className="mx-auto mt-8 max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Create Event</h1>
      <p className="mt-1 text-sm text-slate-600">
        Publish a new upcoming event for ticket bookings.
      </p>

      {error && (
        <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="eventCode" className="block text-sm font-medium text-slate-700">
              Event Code
            </label>
            <input
              id="eventCode"
              type="text"
              required
              value={eventCode}
              onChange={(e) => setEventCode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700">
              Category
            </label>
            <input
              id="category"
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700">
            Event Name
          </label>
          <input
            id="name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="venue" className="block text-sm font-medium text-slate-700">
            Venue
          </label>
          <input
            id="venue"
            type="text"
            required
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="dateTime" className="block text-sm font-medium text-slate-700">
            Date & Time
          </label>
          <input
            id="dateTime"
            type="datetime-local"
            required
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ticketPrice" className="block text-sm font-medium text-slate-700">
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
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="seatsAvailable" className="block text-sm font-medium text-slate-700">
              Seats Available
            </label>
            <input
              id="seatsAvailable"
              type="number"
              min={1}
              required
              value={seatsAvailable}
              onChange={(e) => setSeatsAvailable(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create Event'}
        </button>
      </form>
    </div>
  );
}
