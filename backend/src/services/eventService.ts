import { prisma } from '../utils/prisma';
import { AppError } from '../utils/errors';

export interface CreateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string | Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

function validateEventInput(input: CreateEventInput) {
  const eventCode = input.eventCode?.trim();
  const name = input.name?.trim();
  const venue = input.venue?.trim();
  const category = input.category?.trim();

  if (!eventCode || !name || !venue || !category || !input.dateTime) {
    throw new AppError(
      'eventCode, name, venue, category, and dateTime are required',
      400
    );
  }

  const parsedDate = new Date(input.dateTime);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError('Invalid dateTime', 400);
  }

  if (
    typeof input.ticketPrice !== 'number' ||
    Number.isNaN(input.ticketPrice) ||
    input.ticketPrice < 0
  ) {
    throw new AppError('ticketPrice must be a non-negative number', 400);
  }

  if (
    typeof input.seatsAvailable !== 'number' ||
    !Number.isInteger(input.seatsAvailable) ||
    input.seatsAvailable < 0
  ) {
    throw new AppError('seatsAvailable must be a non-negative integer', 400);
  }

  return {
    eventCode,
    name,
    venue,
    category,
    dateTime: parsedDate,
    ticketPrice: input.ticketPrice,
    seatsAvailable: input.seatsAvailable,
  };
}

export const eventService = {
  async createEvent(input: CreateEventInput) {
    const data = validateEventInput(input);

    const existing = await prisma.event.findUnique({
      where: { eventCode: data.eventCode },
    });
    if (existing) {
      throw new AppError('Event code already exists', 400);
    }

    return prisma.event.create({ data });
  },

  async getUpcomingEvents(category?: string, search?: string) {
    const now = new Date();

    const where: Record<string, unknown> = {
      dateTime: { gte: now },
    };

    if (category && category.trim()) {
      where.category = category.trim();
    }

    if (search && search.trim()) {
      const term = search.trim();
      where.OR = [
        { name: { contains: term } },
        { venue: { contains: term } },
        { eventCode: { contains: term } },
      ];
    }

    return prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });
  },

  async getEventById(id: number) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError('Invalid event id', 400);
    }

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    return event;
  },
};
