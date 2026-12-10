import { NextFunction, Request, Response } from 'express';
import { eventService } from '../services/eventService';

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.createEvent(req.body);
      res.status(201).json({ event });
    } catch (error) {
      next(error);
    }
  },

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = typeof req.query.category === 'string' ? req.query.category : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const events = await eventService.getUpcomingEvents(category, search);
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
};
