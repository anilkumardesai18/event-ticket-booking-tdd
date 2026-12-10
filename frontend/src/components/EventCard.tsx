import { useState } from 'react';
import { EventItem } from '../types';
import { bookingsApi, eventsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface EventCardProps {
  event: EventItem;
  onUpdated: () => void;
}

export function EventCard({ event, onUpdated }: EventCardProps) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [extraSeats, setExtraSeats] = useState(5);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(event.name);
  const [editVenue, setEditVenue] = useState(event.venue);
  const [editPrice, setEditPrice] = useState(String(event.ticketPrice));

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const res = await bookingsApi.create({ eventId: event.id, tickets });
      setSuccess(
        `Booking confirmed! ${res.booking.tickets} ticket(s) — $${res.booking.totalPrice.toFixed(2)}`
      );
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to book tickets');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddSeats = async () => {
    setError('');
    setSuccess('');
    try {
      await eventsApi.addSeats(event.id, extraSeats);
      setSuccess(`Added ${extraSeats} seats`);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await eventsApi.update(event.id, {
        name: editName,
        venue: editVenue,
        ticketPrice: Number(editPrice),
      });
      setEditing(false);
      setSuccess('Event updated');
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update event');
    }
  };

  const handleDelete = async () => {
    setError('');
    try {
      await eventsApi.remove(event.id);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">
            {event.eventCode}
          </span>
        </div>

        {editing ? (
          <form onSubmit={handleSaveEdit} className="space-y-2">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
              aria-label="Edit Name"
            />
            <input
              type="text"
              value={editVenue}
              onChange={(e) => setEditVenue(e.target.value)}
              className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
              aria-label="Edit Venue"
            />
            <input
              type="number"
              step="0.01"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="w-full rounded border border-slate-300 px-2 py-1 text-sm"
              aria-label="Edit Price"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h3 className="text-lg font-bold text-slate-900">{event.name}</h3>
            <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
            <p className="mt-1 text-xs text-slate-500">
              {new Date(event.dateTime).toLocaleString()}
            </p>
          </>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-lg font-bold text-slate-900">
            ${event.ticketPrice.toFixed(2)}
          </span>
          <span
            className={`text-xs font-medium ${
              event.seatsAvailable > 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {event.seatsAvailable} seats left
          </span>
        </div>
      </div>

      {user && event.seatsAvailable > 0 && (
        <form onSubmit={handleBook} className="mt-4 space-y-2 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <label htmlFor={`tickets-${event.id}`} className="text-xs font-medium text-slate-700">
              Tickets
            </label>
            <input
              id={`tickets-${event.id}`}
              type="number"
              min={1}
              max={event.seatsAvailable}
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="w-20 rounded border border-slate-300 px-2 py-1 text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? 'Booking...' : 'Book Tickets'}
            </button>
          </div>
        </form>
      )}

      {user?.role === 'ADMIN' && (
        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              value={extraSeats}
              onChange={(e) => setExtraSeats(Number(e.target.value))}
              className="w-20 rounded border border-slate-300 px-2 py-1 text-xs"
              aria-label="Add seats count"
            />
            <button
              type="button"
              onClick={handleAddSeats}
              className="rounded bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Add Seats
            </button>
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-400"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
      {success && <p className="mt-2 text-xs text-emerald-600">{success}</p>}

      {!user && (
        <p className="mt-4 text-xs text-slate-500">
          Sign in to book tickets for this event.
        </p>
      )}
    </div>
  );
}
