import { BookingItem, EventItem, User } from '../types';

const API_BASE = '/api';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data as T;
}

export const authApi = {
  register(payload: { name: string; email: string; password: string; role?: string }) {
    return request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }) {
    return request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me() {
    return request<{ user: User }>('/auth/me');
  },
};

export const eventsApi = {
  list(params?: { category?: string; search?: string }) {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request<{ events: EventItem[] }>(`/events${qs ? `?${qs}` : ''}`);
  },

  create(payload: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: string;
    ticketPrice: number;
    seatsAvailable: number;
  }) {
    return request<{ event: EventItem }>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export const bookingsApi = {
  list() {
    return request<{ bookings: BookingItem[] }>('/bookings');
  },

  create(payload: { eventId: number; tickets: number }) {
    return request<{ booking: BookingItem }>('/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  cancel(bookingId: number) {
    return request<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
    });
  },
};
