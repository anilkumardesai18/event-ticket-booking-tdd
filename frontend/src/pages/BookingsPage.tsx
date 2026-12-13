import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Download,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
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

  const handleDownload = (booking: BookingItem) => {
    const content = [
      'TICKETHUB — OFFICIAL E-TICKET',
      '=============================',
      `Booking ID: #${booking.id}`,
      `Event: ${booking.event.name} (${booking.event.eventCode})`,
      `Venue: ${booking.event.venue}`,
      `Date: ${new Date(booking.event.dateTime).toLocaleString()}`,
      `Tickets: ${booking.tickets}`,
      `Total Paid: $${booking.totalPrice.toFixed(2)}`,
      `Status: ${booking.status.toUpperCase()}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tickethub-booking-${booking.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalCount = bookings.length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'cancelled').length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#0F172A]">
          My Bookings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View your ticket reservations, download passes, and manage cancellations.
        </p>
      </div>

      {/* 3 KPI Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Bookings
            </span>
            <Ticket className="h-4 w-4 text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0F172A] tabular-nums">
            {totalCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Confirmed
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#10B981] tabular-nums">
            {confirmedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Cancelled
            </span>
            <XCircle className="h-4 w-4 text-[#EF4444]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#EF4444] tabular-nums">
            {cancelledCount}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#EF4444]"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-500">
          Loading bookings...
        </p>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-12 text-center text-sm text-slate-500">
          You have no bookings yet. Browse upcoming events to reserve your seats!
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isConfirmed = booking.status === 'confirmed';
            const canCancel =
              isConfirmed && new Date(booking.event.dateTime) > new Date();
            const eventDate = new Date(booking.event.dateTime);

            return (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-center gap-4">
                  {/* w-24 Thumbnail */}
                  <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[#0F172A] via-[#4F46E5] to-[#3B82F6] text-white shadow-sm">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-200">
                      {eventDate
                        .toLocaleString('en-US', { month: 'short' })
                        .toUpperCase()}
                    </span>
                    <span className="text-2xl font-extrabold leading-tight tabular-nums">
                      {eventDate.getDate()}
                    </span>
                    <span className="text-[10px] font-medium text-indigo-100">
                      {booking.event.category}
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-bold text-[#0F172A]">
                        {booking.event.name}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                          isConfirmed
                            ? 'bg-[#ECFDF5] text-[#10B981] ring-1 ring-emerald-200'
                            : 'bg-[#FEF2F2] text-[#EF4444] ring-1 ring-red-200'
                        }`}
                      >
                        {booking.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-[#4F46E5]" />
                      <span>{booking.event.venue}</span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{eventDate.toLocaleString()}</span>
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-slate-700 tabular-nums">
                      {booking.tickets} ticket(s) • Total:{' '}
                      <span className="font-bold text-[#0F172A]">
                        ${booking.totalPrice.toFixed(2)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleDownload(booking)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-semibold text-[#0F172A] transition hover:bg-slate-100"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </motion.button>

                  {canCancel && (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleCancel(booking.id)}
                      className="rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
                    >
                      Cancel Booking
                    </motion.button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
