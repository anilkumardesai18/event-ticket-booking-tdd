import { NextFunction, Response } from 'express';
import { bookingService } from '../services/bookingService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const bookingController = {
  async create(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const eventId = Number(req.params.id);
      const booking = await bookingService.createBooking({
        userId: req.user!.userId,
        eventId,
        tickets: req.body.tickets,
      });
      res.status(201).json({ booking });
    } catch (error) {
      next(error);
    }
  },

  async list(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const bookings = await bookingService.getUserBookings(req.user!.userId);
      res.status(200).json({ bookings });
    } catch (error) {
      next(error);
    }
  },

  async cancel(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const bookingId = Number(req.params.id);
      const booking = await bookingService.cancelBooking(
        bookingId,
        req.user!.userId
      );
      res.status(200).json({ booking });
    } catch (error) {
      next(error);
    }
  },
};
