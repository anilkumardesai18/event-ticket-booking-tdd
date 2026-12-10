import { prisma } from '../utils/prisma';
import { AppError } from '../utils/errors';

export interface CreateBookingInput {
  userId: number;
  eventId?: number;
  tickets?: number;
}

export const bookingService = {
  async createBooking(input: CreateBookingInput) {
    const { userId, eventId, tickets } = input;

    if (typeof eventId !== 'number' || !Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError('Valid eventId is required', 400);
    }

    if (typeof tickets !== 'number' || !Number.isInteger(tickets) || tickets < 1) {
      throw new AppError('Tickets must be an integer >= 1', 400);
    }

    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new AppError('Event not found', 404);
      }

      if (event.dateTime < new Date()) {
        throw new AppError('Cannot book a past event', 400);
      }

      if (tickets > event.seatsAvailable) {
        throw new AppError(
          `Only ${event.seatsAvailable} seats available`,
          400
        );
      }

      await tx.event.update({
        where: { id: eventId },
        data: { seatsAvailable: { decrement: tickets } },
      });

      const totalPrice = event.ticketPrice * tickets;

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice,
          status: 'confirmed',
        },
        include: { event: true },
      });
    });
  },

  async getUserBookings(userId: number) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  },

  async cancelBooking(bookingId: number, userId: number) {
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError('Invalid booking id', 400);
    }

    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true },
      });

      if (!booking) {
        throw new AppError('Booking not found', 404);
      }

      if (booking.userId !== userId) {
        throw new AppError('You can only cancel your own bookings', 403);
      }

      if (booking.status === 'cancelled') {
        throw new AppError('Booking is already cancelled', 400);
      }

      if (booking.event.dateTime <= new Date()) {
        throw new AppError('Cannot cancel booking after event has started', 400);
      }

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });

      return tx.booking.update({
        where: { id: bookingId },
        data: { status: 'cancelled' },
        include: { event: true },
      });
    });
  },
};
