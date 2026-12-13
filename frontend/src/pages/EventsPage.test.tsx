import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { EventsPage } from './EventsPage';
import { AuthProvider } from '../context/AuthContext';

const mockEvents = [
  {
    id: 1,
    eventCode: 'EVT-001',
    name: 'React Conf 2026',
    venue: 'Tech Hub',
    category: 'Tech',
    dateTime: new Date(Date.now() + 86400000 * 3).toISOString(),
    ticketPrice: 50,
    seatsAvailable: 20,
  },
];

describe('EventsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('renders upcoming events fetched from the API', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ events: mockEvents }),
    } as Response);

    render(
      <MemoryRouter>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('React Conf 2026')).toBeInTheDocument();
    expect(screen.getByText(/Tech Hub/)).toBeInTheDocument();
    expect(screen.getByText(/20 seats left/i)).toBeInTheDocument();
  });

  it('allows an authenticated user to book tickets via POST /api/events/:id/book', async () => {
    localStorage.setItem('token', 'fake-jwt');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 1, name: 'Alice', email: 'alice@example.com', role: 'USER' })
    );

    let currentEvents = mockEvents;
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(async (input, init) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.includes('/api/auth/me')) {
          return {
            ok: true,
            json: async () => ({
              user: { id: 1, name: 'Alice', email: 'alice@example.com', role: 'USER' },
            }),
          } as Response;
        }
        if (url.includes('/api/events/1/book') && init?.method === 'POST') {
          currentEvents = [{ ...mockEvents[0], seatsAvailable: 18 }];
          return {
            ok: true,
            json: async () => ({
              booking: {
                id: 10,
                eventId: 1,
                tickets: 2,
                totalPrice: 100,
                status: 'confirmed',
              },
            }),
          } as Response;
        }
        return {
          ok: true,
          json: async () => ({ events: currentEvents }),
        } as Response;
      });

    render(
      <MemoryRouter>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await screen.findByText('React Conf 2026');
    const input = screen.getByLabelText(/tickets/i);
    await userEvent.clear(input);
    await userEvent.type(input, '2');
    await userEvent.click(screen.getByRole('button', { name: /book tickets/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/booking confirmed/i).length).toBeGreaterThan(0);
    });
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/events/1/book',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('queries /api/events/search when searching', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ events: mockEvents }),
    } as Response);

    render(
      <MemoryRouter>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await screen.findByText('React Conf 2026');
    await userEvent.type(screen.getByPlaceholderText(/search by name/i), 'React');

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/events/search?'),
        expect.anything()
      );
    });
  });
});
