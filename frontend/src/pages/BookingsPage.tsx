import { useCallback, useEffect, useState } from 'react';
import { bookingsApi } from '../api/client';
import { BookingItem } from '../types';

export function BookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await bookingsApi.list();
      setBookings(res.bookings ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: number) => {
    setError('');
    try {
      const res = await bookingsApi.cancel(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? res.booking : b))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel booking');
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">My Bookings</h1>

      {error && (
        <div className="mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading bookings...</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          You have no bookings yet.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">
                    {booking.event.name}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      booking.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {booking.event.venue} • {new Date(booking.event.dateTime).toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {booking.tickets} ticket(s) • Total: ${booking.totalPrice.toFixed(2)}
                </p>
              </div>

              {booking.status === 'confirmed' &&
                new Date(booking.event.dateTime) > new Date() && (
                  <button
                    type="button"
                    onClick={() => handleCancel(booking.id)}
                    className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                  >
                    Cancel Booking
                  </button>
                )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
