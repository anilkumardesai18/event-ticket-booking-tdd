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
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your ticket reservations and manage upcoming cancellations.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Loading bookings...
        </p>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          You have no bookings yet. Browse upcoming events to reserve your seats!
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isConfirmed = booking.status === 'confirmed';
            const canCancel =
              isConfirmed && new Date(booking.event.dateTime) > new Date();

            return (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-bold text-slate-900">
                      {booking.event.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${
                        isConfirmed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {booking.event.venue} •{' '}
                    {new Date(booking.event.dateTime).toLocaleString()}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-slate-700">
                    {booking.tickets} ticket(s) • Total:{' '}
                    <span className="font-bold text-slate-900">
                      ${booking.totalPrice.toFixed(2)}
                    </span>
                  </p>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => handleCancel(booking.id)}
                    className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-500"
                  >
                    Cancel Booking
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
