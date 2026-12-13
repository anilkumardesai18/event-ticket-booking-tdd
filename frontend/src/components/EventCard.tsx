import { useState } from 'react';
import { EventItem } from '../types';
import { bookingsApi, eventsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface EventCardProps {
  event: EventItem;
  onUpdated: () => void;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  concert: 'from-fuchsia-600 to-indigo-700',
  conference: 'from-sky-600 to-blue-800',
  sports: 'from-emerald-600 to-teal-800',
  theatre: 'from-amber-600 to-rose-700',
};

function getGradient(category: string): string {
  return (
    CATEGORY_GRADIENTS[category.toLowerCase()] ??
    'from-indigo-600 to-slate-800'
  );
}

function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function EventCard({ event, onUpdated }: EventCardProps) {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [extraSeats, setExtraSeats] = useState(5);
  const [editing, setEditing] = useState(false);
  const [editCode, setEditCode] = useState(event.eventCode);
  const [editName, setEditName] = useState(event.name);
  const [editVenue, setEditVenue] = useState(event.venue);
  const [editCategory, setEditCategory] = useState(event.category);
  const [editDateTime, setEditDateTime] = useState(() =>
    toDateTimeLocal(event.dateTime)
  );
  const [editPrice, setEditPrice] = useState(String(event.ticketPrice));
  const [editSeats, setEditSeats] = useState(String(event.seatsAvailable));

  const isSoldOut = event.seatsAvailable === 0;
  const isPast = new Date(event.dateTime) <= new Date();
  const isBookDisabled = submitting || isSoldOut || isPast;
  const totalPrice = event.ticketPrice * tickets;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBookDisabled) return;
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

  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await eventsApi.addSeats(event.id, extraSeats);
      setSuccess(`Added ${extraSeats} seat(s)`);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats');
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (new Date(editDateTime) <= new Date()) {
      setError('Event date must be in future');
      return;
    }

    try {
      await eventsApi.update(event.id, {
        eventCode: editCode,
        name: editName,
        venue: editVenue,
        category: editCategory,
        dateTime: new Date(editDateTime).toISOString(),
        ticketPrice: Number(editPrice),
        seatsAvailable: Number(editSeats),
      });
      setEditing(false);
      setSuccess('Event updated');
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update event');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await eventsApi.remove(event.id);
      onUpdated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event');
    }
  };

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div>
        <div
          className={`relative flex h-32 items-end justify-between bg-gradient-to-br ${getGradient(
            event.category
          )} p-4 text-white`}
        >
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
            {event.category}
          </span>
          <div className="flex items-center gap-1.5">
            {isSoldOut && (
              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                SOLD OUT
              </span>
            )}
            {isPast && (
              <span className="rounded-full bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 shadow-sm">
                Started
              </span>
            )}
          </div>
        </div>

        <div className="p-5">
          <div className="mb-1 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400">
              {event.eventCode}
            </span>
          </div>

          {editing ? (
            <form onSubmit={handleSaveEdit} className="mt-2 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  aria-label="Edit Event Code"
                  required
                />
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  aria-label="Edit Category"
                  required
                />
              </div>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                aria-label="Edit Name"
                required
              />
              <input
                type="text"
                value={editVenue}
                onChange={(e) => setEditVenue(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                aria-label="Edit Venue"
                required
              />
              <input
                type="datetime-local"
                min={toDateTimeLocal(new Date().toISOString())}
                value={editDateTime}
                onChange={(e) => setEditDateTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                aria-label="Edit DateTime"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  aria-label="Edit Price"
                  required
                />
                <input
                  type="number"
                  min={0}
                  value={editSeats}
                  onChange={(e) => setEditSeats(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                  aria-label="Edit Seats"
                  required
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {event.name}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{event.venue}</p>
              <p className="mt-1 text-xs text-slate-500">
                {new Date(event.dateTime).toLocaleString()}
              </p>
            </>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="text-xl font-extrabold text-slate-900">
              ${event.ticketPrice.toFixed(2)}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isSoldOut
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {event.seatsAvailable} seats left
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-4">
        {user ? (
          <form onSubmit={handleBook} className="space-y-2.5">
            <div className="flex items-center gap-2">
              <label
                htmlFor={`tickets-${event.id}`}
                className="text-xs font-semibold text-slate-700"
              >
                Tickets
              </label>
              <input
                id={`tickets-${event.id}`}
                type="number"
                min={1}
                max={Math.max(1, event.seatsAvailable)}
                disabled={isSoldOut || isPast}
                value={tickets}
                onChange={(e) => setTickets(Math.max(1, Number(e.target.value)))}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm disabled:bg-slate-100"
              />
              <button
                type="submit"
                disabled={isBookDisabled}
                className="flex-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {submitting
                  ? 'Booking...'
                  : isSoldOut
                  ? 'Sold Out'
                  : isPast
                  ? 'Event Started'
                  : `Book Tickets — $${totalPrice.toFixed(2)}`}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-center text-xs font-medium text-slate-500">
            Sign in to book tickets for this event.
          </p>
        )}

        {user?.role === 'ADMIN' && (
          <div className="mt-3 space-y-2 border-t border-slate-200/80 pt-3">
            <form onSubmit={handleAddSeats} className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={extraSeats}
                onChange={(e) => setExtraSeats(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                aria-label="Add seats count"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-slate-700"
              >
                Add Seats
              </button>
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-amber-400"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-500"
              >
                Delete
              </button>
            </form>
          </div>
        )}

        {error && (
          <p className="mt-2 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600">
            {error}
          </p>
        )}
        {success && (
          <p className="mt-2 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700">
            {success}
          </p>
        )}
      </div>
    </div>
  );
}
