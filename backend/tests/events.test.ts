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

    it('rejects creating an event with dateTime in the past with 400', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const pastDate = new Date(Date.now() - 86400000).toISOString();

      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'EVT-PAST',
          name: 'Past Event',
          venue: 'Main Hall',
          category: 'Concert',
          dateTime: pastDate,
          ticketPrice: 25,
          seatsAvailable: 50,
        });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Event date must be in future' });

      const found = await prisma.event.findUnique({ where: { eventCode: 'EVT-PAST' } });
      expect(found).toBeNull();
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

  describe('GET /api/events/search', () => {
    it('filters upcoming events by name, venue, category, date range, and price range case-insensitively', async () => {
      const day = 86400000;
      const now = Date.now();

      await prisma.event.createMany({
        data: [
          {
            eventCode: 'SRCH-PAST',
            name: 'Rock Past',
            venue: 'Grand Arena',
            category: 'Music',
            dateTime: new Date(now - day),
            ticketPrice: 50,
            seatsAvailable: 20,
          },
          {
            eventCode: 'SRCH-1',
            name: 'Rock Festival',
            venue: 'Grand Arena',
            category: 'Music',
            dateTime: new Date(now + day * 2),
            ticketPrice: 60,
            seatsAvailable: 50,
          },
          {
            eventCode: 'SRCH-2',
            name: 'Jazz Night',
            venue: 'Blue Note Club',
            category: 'Music',
            dateTime: new Date(now + day * 5),
            ticketPrice: 120,
            seatsAvailable: 30,
          },
          {
            eventCode: 'SRCH-3',
            name: 'Tech Rockers',
            venue: 'Convention Center',
            category: 'Tech',
            dateTime: new Date(now + day * 8),
            ticketPrice: 40,
            seatsAvailable: 80,
          },
        ],
      });

      const byNameAndVenue = await request(app).get(
        '/api/events/search?name=rock&venue=grand'
      );
      expect(byNameAndVenue.status).toBe(200);
      expect(byNameAndVenue.body.events).toHaveLength(1);
      expect(byNameAndVenue.body.events[0].eventCode).toBe('SRCH-1');

      const byPriceAndCategory = await request(app).get(
        `/api/events/search?category=Music&minPrice=50&maxPrice=100&from=${new Date(now).toISOString()}&to=${new Date(now + day * 4).toISOString()}`
      );
      expect(byPriceAndCategory.status).toBe(200);
      expect(byPriceAndCategory.body.events).toHaveLength(1);
      expect(byPriceAndCategory.body.events[0].eventCode).toBe('SRCH-1');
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

  describe('PUT /api/events/:id', () => {
    it('allows ADMIN to update any field of an event', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-UPD',
          name: 'Old Name',
          venue: 'Old Venue',
          category: 'Music',
          dateTime: new Date(Date.now() + 86400000),
          ticketPrice: 25,
          seatsAvailable: 40,
        },
      });

      const res = await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'New Name', ticketPrice: 75 });

      expect(res.status).toBe(200);
      expect(res.body.event).toMatchObject({
        eventCode: 'EVT-UPD',
        name: 'New Name',
        ticketPrice: 75,
      });
    });

    it('rejects updating to a duplicate eventCode with 400', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const e1 = await prisma.event.create({
        data: {
          eventCode: 'EVT-ONE',
          name: 'One',
          venue: 'V1',
          category: 'Music',
          dateTime: new Date(Date.now() + 86400000),
          ticketPrice: 20,
          seatsAvailable: 10,
        },
      });
      const e2 = await prisma.event.create({
        data: {
          eventCode: 'EVT-TWO',
          name: 'Two',
          venue: 'V2',
          category: 'Music',
          dateTime: new Date(Date.now() + 86400000),
          ticketPrice: 20,
          seatsAvailable: 10,
        },
      });

      const res = await request(app)
        .put(`/api/events/${e2.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: e1.eventCode });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Event code already exists' });
    });

    it('returns 404 when updating non-existent event', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const res = await request(app)
        .put('/api/events/99999')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Ghost' });

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ message: 'Event not found' });
    });

    it('rejects updating an event with dateTime in the past with 400', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const futureDate = new Date(Date.now() + 86400000 * 3);
      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-NOPAST-UPD',
          name: 'Upcoming Event',
          venue: 'Hall',
          category: 'Concert',
          dateTime: futureDate,
          ticketPrice: 30,
          seatsAvailable: 20,
        },
      });

      const res = await request(app)
        .put(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ dateTime: new Date(Date.now() - 86400000).toISOString() });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ message: 'Event date must be in future' });

      const unchanged = await prisma.event.findUnique({ where: { id: event.id } });
      expect(unchanged?.dateTime.toISOString()).toBe(futureDate.toISOString());
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows ADMIN to delete an event and returns 404 if not found', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-DEL',
          name: 'Delete Me',
          venue: 'Hall',
          category: 'Tech',
          dateTime: new Date(Date.now() + 86400000),
          ticketPrice: 10,
          seatsAvailable: 15,
        },
      });

      const delRes = await request(app)
        .delete(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(delRes.status).toBe(200);

      const missingRes = await request(app)
        .delete(`/api/events/${event.id}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(missingRes.status).toBe(404);
      expect(missingRes.body).toEqual({ message: 'Event not found' });
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows ADMIN to add seats when integer >= 1 and rejects invalid seats with 400', async () => {
      const adminToken = await registerAndGetToken('ADMIN');
      const event = await prisma.event.create({
        data: {
          eventCode: 'EVT-SEATS',
          name: 'Seat Event',
          venue: 'Hall',
          category: 'Tech',
          dateTime: new Date(Date.now() + 86400000),
          ticketPrice: 10,
          seatsAvailable: 15,
        },
      });

      const badRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badRes.status).toBe(400);

      const goodRes = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });
      expect(goodRes.status).toBe(200);
      expect(goodRes.body.event.seatsAvailable).toBe(25);
    });
  });
});
