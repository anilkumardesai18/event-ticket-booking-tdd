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

export interface UpdateEventInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string | Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export interface SearchEventsInput {
  name?: string;
  venue?: string;
  category?: string;
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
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
  if (parsedDate < new Date()) {
    throw new AppError('Event date must be in future', 400);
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

function validateEventId(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid event id', 400);
  }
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

  async getUpcomingEvents() {
    return prisma.event.findMany({
      where: { dateTime: { gte: new Date() } },
      orderBy: { dateTime: 'asc' },
    });
  },

  async searchEvents(filters: SearchEventsInput) {
    const now = new Date();
    const fromDate = filters.from ? new Date(filters.from) : null;
    const toDate = filters.to ? new Date(filters.to) : null;

    if (fromDate && Number.isNaN(fromDate.getTime())) {
      throw new AppError('Invalid from date', 400);
    }
    if (toDate && Number.isNaN(toDate.getTime())) {
      throw new AppError('Invalid to date', 400);
    }

    const minDate = fromDate && fromDate > now ? fromDate : now;
    const dateFilter: { gte: Date; lte?: Date } = { gte: minDate };
    if (toDate) {
      dateFilter.lte = toDate;
    }

    const priceFilter: { gte?: number; lte?: number } = {};
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      const min = Number(filters.minPrice);
      if (Number.isNaN(min)) throw new AppError('Invalid minPrice', 400);
      priceFilter.gte = min;
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      const max = Number(filters.maxPrice);
      if (Number.isNaN(max)) throw new AppError('Invalid maxPrice', 400);
      priceFilter.lte = max;
    }

    const where: Record<string, unknown> = {
      dateTime: dateFilter,
    };

    if (Object.keys(priceFilter).length > 0) {
      where.ticketPrice = priceFilter;
    }

    if (filters.category && filters.category.trim()) {
      where.category = filters.category.trim();
    }

    const events = await prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });

    const nameQuery = filters.name?.trim().toLowerCase();
    const venueQuery = filters.venue?.trim().toLowerCase();

    return events.filter((event) => {
      if (nameQuery && !event.name.toLowerCase().includes(nameQuery)) {
        return false;
      }
      if (venueQuery && !event.venue.toLowerCase().includes(venueQuery)) {
        return false;
      }
      return true;
    });
  },

  async getEventById(id: number) {
    validateEventId(id);

    const event = await prisma.event.findUnique({ where: { id } });
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    return event;
  },

  async updateEvent(id: number, input: UpdateEventInput) {
    validateEventId(id);

    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    const data: Record<string, unknown> = {};

    if (input.eventCode !== undefined) {
      const code = input.eventCode.trim();
      if (!code) throw new AppError('eventCode cannot be empty', 400);
      if (code !== existing.eventCode) {
        const dup = await prisma.event.findUnique({ where: { eventCode: code } });
        if (dup) throw new AppError('Event code already exists', 400);
      }
      data.eventCode = code;
    }

    if (input.name !== undefined) {
      const name = input.name.trim();
      if (!name) throw new AppError('name cannot be empty', 400);
      data.name = name;
    }

    if (input.venue !== undefined) {
      const venue = input.venue.trim();
      if (!venue) throw new AppError('venue cannot be empty', 400);
      data.venue = venue;
    }

    if (input.category !== undefined) {
      const category = input.category.trim();
      if (!category) throw new AppError('category cannot be empty', 400);
      data.category = category;
    }

    if (input.dateTime !== undefined) {
      const parsedDate = new Date(input.dateTime);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new AppError('Invalid dateTime', 400);
      }
      if (parsedDate < new Date()) {
        throw new AppError('Event date must be in future', 400);
      }
      data.dateTime = parsedDate;
    }

    if (input.ticketPrice !== undefined) {
      if (
        typeof input.ticketPrice !== 'number' ||
        Number.isNaN(input.ticketPrice) ||
        input.ticketPrice < 0
      ) {
        throw new AppError('ticketPrice must be a non-negative number', 400);
      }
      data.ticketPrice = input.ticketPrice;
    }

    if (input.seatsAvailable !== undefined) {
      if (
        typeof input.seatsAvailable !== 'number' ||
        !Number.isInteger(input.seatsAvailable) ||
        input.seatsAvailable < 0
      ) {
        throw new AppError('seatsAvailable must be a non-negative integer', 400);
      }
      data.seatsAvailable = input.seatsAvailable;
    }

    return prisma.event.update({
      where: { id },
      data,
    });
  },

  async deleteEvent(id: number) {
    validateEventId(id);

    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    await prisma.$transaction(async (tx) => {
      await tx.booking.deleteMany({ where: { eventId: id } });
      await tx.event.delete({ where: { id } });
    });
  },

  async addSeats(id: number, seats?: number) {
    validateEventId(id);

    if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1) {
      throw new AppError('seats must be an integer >= 1', 400);
    }

    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    return prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    });
  },
};
