import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { BookingsPage } from './BookingsPage';
import { AuthProvider } from '../context/AuthContext';

const mockBookings = [
  {
    id: 5,
    eventId: 1,
    tickets: 2,
    totalPrice: 100,
    bookedAt: new Date().toISOString(),
    status: 'confirmed',
    event: {
      id: 1,
      eventCode: 'EVT-001',
      name: 'Music Night',
      venue: 'Arena',
      category: 'Music',
      dateTime: new Date(Date.now() + 86400000 * 2).toISOString(),
      ticketPrice: 50,
      seatsAvailable: 8,
    },
  },
];

describe('BookingsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.setItem('token', 'fake-jwt');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 1, name: 'Alice', email: 'alice@example.com', role: 'USER' })
    );
  });

  it('renders user bookings and allows cancelling a confirmed booking', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/auth/me')) {
        return {
          ok: true,
          json: async () => ({
            user: { id: 1, name: 'Alice', email: 'alice@example.com', role: 'USER' },
          }),
        } as Response;
      }
      if (url.includes('/cancel') && init?.method === 'PATCH') {
        return {
          ok: true,
          json: async () => ({
            booking: { ...mockBookings[0], status: 'cancelled' },
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({ bookings: mockBookings }),
      } as Response;
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <BookingsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Music Night')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
    });
  });
});
