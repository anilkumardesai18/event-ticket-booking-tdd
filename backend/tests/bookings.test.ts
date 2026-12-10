import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/utils/prisma';

async function registerUser(email: string, name = 'User') {
  const res = await request(app).post('/api/auth/register').send({
    name,
    email,
    password: 'password123',
  });
  return res.body as { token: string; user: { id: number; email: string } };
}

async function createEvent(
  overrides: Partial<{
    eventCode: string;
    dateTime: Date;
    ticketPrice: number;
    seatsAvailable: number;
  }> = {}
) {
  return prisma.event.create({
    data: {
      eventCode: overrides.eventCode ?? `EVT-${Date.now()}-${Math.random()}`,
      name: 'Test Concert',
      venue: 'Grand Arena',
      category: 'Music',
      dateTime: overrides.dateTime ?? new Date(Date.now() + 86400000 * 3),
      ticketPrice: overrides.ticketPrice ?? 50,
      seatsAvailable: overrides.seatsAvailable ?? 10,
    },
  });
}

describe('Bookings API', () => {
  describe('POST /api/events/:id/book', () => {
    it('books tickets, calculates totalPrice, and decrements seatsAvailable atomically', async () => {
      const { token } = await registerUser('buyer@example.com');
      const event = await createEvent({ ticketPrice: 40, seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.booking).toMatchObject({
        eventId: event.id,
        tickets: 3,
        totalPrice: 120,
        status: 'confirmed',
      });

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(7);
    });

    it('rejects non-integer or < 1 tickets with 400 and leaves seats unchanged', async () => {
      const { token } = await registerUser('buyer2@example.com');
      const event = await createEvent({ seatsAvailable: 10 });

      const zeroRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 0 });
      expect(zeroRes.status).toBe(400);

      const floatRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 1.5 });
      expect(floatRes.status).toBe(400);

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(10);
    });

    it('rejects booking more tickets than seatsAvailable with 400 and leaves seats unchanged', async () => {
      const { token } = await registerUser('buyer3@example.com');
      const event = await createEvent({ seatsAvailable: 5 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 6 });

      expect(res.status).toBe(400);
      expect(res.body.message).toBeDefined();

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(5);
    });

    it('rejects booking a past event with 400', async () => {
      const { token } = await registerUser('buyer4@example.com');
      const pastEvent = await createEvent({
        dateTime: new Date(Date.now() - 3600000),
        seatsAvailable: 10,
      });

      const res = await request(app)
        .post(`/api/events/${pastEvent.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Cannot book a past event' });
    });

    it('preserves totalPrice at time of booking even if event ticketPrice later changes', async () => {
      const { token } = await registerUser('buyer5@example.com');
      const event = await createEvent({ ticketPrice: 100, seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 2 });

      expect(res.status).toBe(201);
      expect(res.body.booking.totalPrice).toBe(200);

      await prisma.event.update({
        where: { id: event.id },
        data: { ticketPrice: 250 },
      });

      const booking = await prisma.booking.findUnique({
        where: { id: res.body.booking.id },
      });
      expect(booking?.totalPrice).toBe(200);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('returns only the authenticated user bookings with event details', async () => {
      const user1 = await registerUser('u1@example.com');
      const user2 = await registerUser('u2@example.com');
      const event = await createEvent({ seatsAvailable: 10 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user1.token}`)
        .send({ tickets: 2 });

      await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${user2.token}`)
        .send({ tickets: 1 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${user1.token}`);

      expect(res.status).toBe(200);
      expect(res.body.bookings).toHaveLength(1);
      expect(res.body.bookings[0].tickets).toBe(2);
      expect(res.body.bookings[0].event.eventCode).toBe(event.eventCode);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('cancels a booking by owner before event starts and returns seats', async () => {
      const { token } = await registerUser('owner@example.com');
      const event = await createEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.booking.status).toBe('cancelled');

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(10);
    });

    it('rejects cancellation by non-owner with 403', async () => {
      const owner = await registerUser('realowner@example.com');
      const other = await registerUser('other@example.com');
      const event = await createEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ tickets: 2 });

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${other.token}`);

      expect(cancelRes.status).toBe(403);
      expect(cancelRes.body).toEqual({ message: 'You can only cancel your own bookings' });
    });

    it('rejects cancelling an already cancelled booking with 400', async () => {
      const { token } = await registerUser('doublecancel@example.com');
      const event = await createEvent({ seatsAvailable: 10 });

      const bookRes = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 3 });

      await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      const secondCancelRes = await request(app)
        .post(`/api/bookings/${bookRes.body.booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(secondCancelRes.status).toBe(400);
      expect(secondCancelRes.body).toEqual({ message: 'Booking is already cancelled' });

      const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
      expect(updatedEvent?.seatsAvailable).toBe(10);
    });

    it('rejects cancelling after event has started with 400', async () => {
      const { token, user } = await registerUser('latecancel@example.com');
      const pastEvent = await createEvent({
        dateTime: new Date(Date.now() - 10000),
        seatsAvailable: 10,
      });

      const booking = await prisma.booking.create({
        data: {
          userId: user.id,
          eventId: pastEvent.id,
          tickets: 2,
          totalPrice: 100,
          status: 'confirmed',
        },
      });

      const res = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Cannot cancel booking after event has started' });
    });
  });

  describe('Deprecated booking endpoints removed', () => {
    it('returns 404 for old POST /api/bookings, GET /api/bookings, and PATCH /api/bookings/:id/cancel', async () => {
      const { token } = await registerUser('old@example.com');

      const postOld = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({ eventId: 1, tickets: 1 });
      expect(postOld.status).toBe(404);

      const getOld = await request(app)
        .get('/api/bookings')
        .set('Authorization', `Bearer ${token}`);
      expect(getOld.status).toBe(404);

      const patchOld = await request(app)
        .patch('/api/bookings/1/cancel')
        .set('Authorization', `Bearer ${token}`);
      expect(patchOld.status).toBe(404);
    });
  });
});
