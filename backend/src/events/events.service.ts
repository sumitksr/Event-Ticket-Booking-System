import { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../database.js'
import { HttpError } from '../errors.js'
import type {
  CreateEventInput,
  EventFilters,
  UpdateEventInput,
} from './events.schemas.js'

/** Turns the database errors we expect into clear messages for the client. */
function toEventError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002': // Unique constraint failed
        return new HttpError(409, 'Event code is already in use')
      case 'P2003': // Foreign key constraint failed
        return new HttpError(409, 'An event with bookings cannot be deleted')
      case 'P2025': // Record not found
        return new HttpError(404, 'Event not found')
    }
  }
  return error
}

/** Finds upcoming events that match every given filter, soonest first. */
export function findUpcomingEvents(filters: EventFilters = {}) {
  // On SQLite, "contains" already ignores letter case.
  return prisma.event.findMany({
    where: {
      name: { contains: filters.name },
      venue: { contains: filters.venue },
      category: { contains: filters.category },
      startsAt: { gt: new Date(), gte: filters.from, lte: filters.to },
      priceCents: { gte: filters.minPriceCents, lte: filters.maxPriceCents },
    },
    orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
  })
}

export async function createEvent(data: CreateEventInput) {
  try {
    return await prisma.event.create({ data })
  } catch (error) {
    throw toEventError(error)
  }
}

export async function updateEvent(id: number, data: UpdateEventInput) {
  try {
    return await prisma.event.update({ where: { id }, data })
  } catch (error) {
    throw toEventError(error)
  }
}

export async function deleteEvent(id: number) {
  try {
    await prisma.event.delete({ where: { id } })
  } catch (error) {
    throw toEventError(error)
  }
}

export async function addSeats(id: number, seats: number) {
  try {
    // The database does the addition, so simultaneous requests all count.
    return await prisma.event.update({
      where: { id },
      data: { seatsAvailable: { increment: seats } },
    })
  } catch (error) {
    throw toEventError(error)
  }
}
