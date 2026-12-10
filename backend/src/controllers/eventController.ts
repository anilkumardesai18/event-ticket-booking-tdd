import { NextFunction, Request, Response } from 'express';
import { eventService } from '../services/eventService';

function queryParam(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.createEvent(req.body);
      res.status(201).json({ event });
    } catch (error) {
      next(error);
    }
  },

  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventService.getUpcomingEvents();
      res.status(200).json({ events });
    } catch (error) {
      next(error);
    }
  },

  async search(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventService.searchEvents({
        name: queryParam(req.query.name),
        venue: queryParam(req.query.venue),
        category: queryParam(req.query.category),
        from: queryParam(req.query.from),
        to: queryParam(req.query.to),
        minPrice: queryParam(req.query.minPrice),
        maxPrice: queryParam(req.query.maxPrice),
      });
      res.status(200).json({ events });
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const event = await eventService.getEventById(id);
      res.status(200).json({ event });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const event = await eventService.updateEvent(id, req.body);
      res.status(200).json({ event });
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      await eventService.deleteEvent(id);
      res.status(200).json({ message: 'Event deleted' });
    } catch (error) {
      next(error);
    }
  },

  async addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      const event = await eventService.addSeats(id, req.body.seats);
      res.status(200).json({ event });
    } catch (error) {
      next(error);
    }
  },
};
