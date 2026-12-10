import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/utils/prisma';

async function registerAndGetToken(role: 'USER' | 'ADMIN' = 'USER', email = `${role.toLowerCase()}@example.com`) {
  const res = await request(app).post('/api/auth/register').send({
    name: `${role} User`,
    email,
    password: 'password123',
    role,
  });
  return res.body.token as string;
}

describe('Events API', () => {
  describe('POST /api/events', () => {
    it('allows ADMIN to create an event', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-101',
          name: 'Tech Summit',
          venue: 'Main Hall',
          category: 'Conference',
          dateTime: futureDate,
          ticketPrice: 49.99,
          seatsAvailable: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.event).toMatchObject({
        eventCode: 'EVT-101',
        name: 'Tech Summit',
        venue: 'Main Hall',
        category: 'Conference',
        ticketPrice: 49.99,
        seatsAvailable: 100,
      });
    });

    it('rejects duplicate eventCode with 400', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-DUP',
          name: 'First Event',
          venue: 'Hall A',
          category: 'Music',
          dateTime: futureDate,
          ticketPrice: 25,
          seatsAvailable: 50,
        });

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-DUP',
          name: 'Duplicate Event',
          venue: 'Hall B',
          category: 'Music',
          dateTime: futureDate,
          ticketPrice: 30,
          seatsAvailable: 20,
        });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Event code already exists' });
    });

    it('rejects non-ADMIN user with 403', async () => {
      const userToken = await registerAndGetToken('USER');
      const futureDate = new Date(Date.now() + 86400000).toISOString();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'EVT-NOAUTH',
          name: 'Blocked Event',
          venue: 'Hall A',
          category: 'Music',
          dateTime: futureDate,
          ticketPrice: 25,
          seatsAvailable: 50,
        });

      expect(res.status).toBe(403);
      expect(res.body.message).toBeDefined();
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events sorted by dateTime ascending', async () => {
      const pastDate = new Date(Date.now() - 86400000);
      const laterDate = new Date(Date.now() + 86400000 * 10);
      const soonerDate = new Date(Date.now() + 86400000 * 2);

      await prisma.event.createMany({
        data: [
          {
            eventCode: 'PAST-1',
            name: 'Past Concert',
            venue: 'Old Hall',
            category: 'Music',
            dateTime: pastDate,
            ticketPrice: 20,
            seatsAvailable: 10,
          },
          {
            eventCode: 'FUT-2',
            name: 'Later Concert',
            venue: 'Arena',
            category: 'Music',
            dateTime: laterDate,
            ticketPrice: 50,
            seatsAvailable: 100,
          },
          {
            eventCode: 'FUT-1',
            name: 'Sooner Meetup',
            venue: 'Room 1',
            category: 'Tech',
            dateTime: soonerDate,
            ticketPrice: 10,
            seatsAvailable: 30,
          },
        ],
      });

      const res = await request(app).get('/api/events');

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events[0].eventCode).toBe('FUT-1');
      expect(res.body.events[1].eventCode).toBe('FUT-2');
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns event details by id', async () => {
      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-SINGLE',
          name: 'Single Event',
          venue: 'Main Stage',
          category: 'Workshop',
          dateTime: new Date(Date.now() + 86400000),
          ticketPrice: 15,
          seatsAvailable: 25,
        },
      });

      const res = await request(app).get(`/api/events/${event.id}`);

      expect(res.status).toBe(200);
      expect(res.body.event.eventCode).toBe('EVT-SINGLE');
    });

    it('returns 404 for non-existent event', async () => {
      const res = await request(app).get('/api/events/99999');

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'Event not found' });
    });
  });
});
