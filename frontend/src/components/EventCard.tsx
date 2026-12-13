import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  MapPin,
  Minus,
  Pencil,
  Plus,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { EventItem } from '../types';
import { bookingsApi, eventsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface EventCardProps {
  event: EventItem;
  onUpdated: () => void;
  onToast?: (message: string, type?: 'success' | 'error') => void;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  concert: 'from-[#4F46E5] via-purple-600 to-[#3B82F6]',
  conference: 'from-[#0F172A] via-[#4F46E5] to-[#3B82F6]',
  sports: 'from-emerald-600 via-teal-600 to-[#3B82F6]',
  theatre: 'from-amber-600 via-rose-600 to-[#4F46E5]',
};

function getGradient(category: string): string {
  return (
    CATEGORY_GRADIENTS[category.toLowerCase()] ??
    'from-[#0F172A] via-[#4F46E5] to-[#3B82F6]'
  );
}

function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function EventCard({ event, onUpdated, onToast }: EventCardProps) {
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

  const eventDate = new Date(event.dateTime);
  const monthLabel = eventDate.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const dayLabel = eventDate.getDate();

  const seatsPillClass = isSoldOut
    ? 'bg-[#FEF2F2] text-[#EF4444] ring-1 ring-red-200'
    : event.seatsAvailable <= 5
    ? 'bg-amber-50 text-[#F59E0B] ring-1 ring-amber-200'
    : 'bg-[#ECFDF5] text-[#10B981] ring-1 ring-emerald-200';

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBookDisabled) return;
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const res = await bookingsApi.create({ eventId: event.id, tickets });
      const msg = `Booking confirmed! ${res.booking.tickets} ticket(s) — $${res.booking.totalPrice.toFixed(2)}`;
      setSuccess(msg);
      onToast?.(msg, 'success');
      onUpdated();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to book tickets';
      setError(msg);
      onToast?.(msg, 'error');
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
      const msg = `Added ${extraSeats} seat(s)`;
      setSuccess(msg);
      onToast?.(msg, 'success');
      onUpdated();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add seats';
      setError(msg);
      onToast?.(msg, 'error');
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
      onToast?.('Event updated', 'success');
      onUpdated();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update event';
      setError(msg);
      onToast?.(msg, 'error');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await eventsApi.remove(event.id);
      onToast?.('Event deleted', 'success');
      onUpdated();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete event';
      setError(msg);
      onToast?.(msg, 'error');
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      whileHover={{
        y: -4,
        boxShadow: '0 14px 32px -8px rgba(79, 70, 229, 0.30)',
        borderColor: 'rgba(79, 70, 229, 0.30)',
      }}
      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm transition-colors"
    >
      <div>
        {/* h-48 Header */}
        <div className="relative h-48 overflow-hidden">
          <motion.div
            whileHover={{ scale: 1.04 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`h-full w-full bg-gradient-to-br ${getGradient(event.category)}`}
          />

          {/* Frosted Date Badge */}
          <div className="absolute left-4 top-4 flex flex-col items-center rounded-xl bg-white/90 px-3 py-1.5 text-center shadow-sm backdrop-blur-md">
            <span className="text-[10px] font-bold tracking-wider text-[#4F46E5]">
              {monthLabel}
            </span>
            <span className="text-lg font-extrabold leading-none text-[#0F172A] tabular-nums">
              {dayLabel}
            </span>
          </div>

          {/* Status Badges */}
          <div className="absolute right-4 top-4 flex items-center gap-1.5">
            {isSoldOut && (
              <span className="rounded-full bg-[#EF4444] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
                SOLD OUT
              </span>
            )}
            {isPast && (
              <span className="rounded-full bg-[#0F172A]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F59E0B] backdrop-blur-sm">
                Started
              </span>
            )}
          </div>

          {/* Category Tag */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
              {event.category}
            </span>
            <span className="rounded-full bg-black/25 px-2.5 py-1 font-mono text-[11px] text-slate-100 backdrop-blur-sm">
              {event.eventCode}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          {editing ? (
            <form onSubmit={handleSaveEdit} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  aria-label="Edit Event Code"
                  required
                />
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  aria-label="Edit Category"
                  required
                />
              </div>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                aria-label="Edit Name"
                required
              />
              <input
                type="text"
                value={editVenue}
                onChange={(e) => setEditVenue(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-sm"
                aria-label="Edit Venue"
                required
              />
              <input
                type="datetime-local"
                min={toDateTimeLocal(new Date().toISOString())}
                value={editDateTime}
                onChange={(e) => setEditDateTime(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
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
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  aria-label="Edit Price"
                  required
                />
                <input
                  type="number"
                  min={0}
                  value={editSeats}
                  onChange={(e) => setEditSeats(e.target.value)}
                  className="rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs"
                  aria-label="Edit Seats"
                  required
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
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
              <h3 className="text-lg font-bold text-[#0F172A] transition-colors group-hover:text-[#4F46E5]">
                {event.name}
              </h3>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                <span>{event.venue}</span>
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span>{eventDate.toLocaleString()}</span>
              </p>
            </>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3">
            <span className="text-xl font-extrabold text-[#0F172A] tabular-nums">
              ${event.ticketPrice.toFixed(2)}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ${seatsPillClass}`}
            >
              {event.seatsAvailable} seats left
            </span>
          </div>
        </div>
      </div>

      {/* Booking & Admin Footer */}
      <div className="border-t border-[#F1F5F9] bg-[#F8FAFC]/70 px-5 py-4">
        {user ? (
          <form onSubmit={handleBook} className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-xl border border-[#E2E8F0] bg-white px-1 py-0.5 shadow-sm">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={isSoldOut || isPast || tickets <= 1}
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <label htmlFor={`tickets-${event.id}`} className="sr-only">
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
                  className="w-10 bg-transparent text-center text-sm font-semibold text-[#0F172A] tabular-nums focus:outline-none disabled:text-slate-400"
                />
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={isSoldOut || isPast || tickets >= event.seatsAvailable}
                  onClick={() =>
                    setTickets((t) => Math.min(event.seatsAvailable, t + 1))
                  }
                  className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <motion.button
                type="submit"
                disabled={isBookDisabled}
                whileHover={isBookDisabled ? undefined : { scale: 1.015 }}
                whileTap={isBookDisabled ? undefined : { scale: 0.97 }}
                className="flex-1 rounded-xl bg-[#4F46E5] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4338CA] disabled:cursor-not-allowed disabled:bg-slate-300 tabular-nums"
              >
                {submitting
                  ? 'Booking...'
                  : isSoldOut
                  ? 'Sold Out'
                  : isPast
                  ? 'Event Started'
                  : `Book Tickets — $${totalPrice.toFixed(2)}`}
              </motion.button>
            </div>
          </form>
        ) : (
          <p className="text-center text-xs font-medium text-slate-500">
            Sign in to book tickets for this event.
          </p>
        )}

        {user?.role === 'ADMIN' && (
          <div className="mt-3 border-t border-[#F1F5F9] pt-3">
            <form onSubmit={handleAddSeats} className="flex flex-wrap items-center gap-1.5">
              <input
                type="number"
                min={1}
                value={extraSeats}
                onChange={(e) => setExtraSeats(Number(e.target.value))}
                className="w-16 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-xs tabular-nums"
                aria-label="Add seats count"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <PlusCircle className="h-3 w-3" />
                <span>Add Seats</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setEditing((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#F59E0B] px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <Pencil className="h-3 w-3" />
                <span>Edit</span>
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-lg bg-[#EF4444] px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
              >
                <Trash2 className="h-3 w-3" />
                <span>Delete</span>
              </motion.button>
            </form>
          </div>
        )}

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 rounded-lg bg-[#FEF2F2] px-2.5 py-1.5 text-xs font-medium text-[#EF4444]"
            >
              {error}
            </motion.p>
          )}
          {success && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-medium text-[#10B981]"
            >
              {success}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
