import { DatabaseError, getDatabaseErrorCode, prisma } from '../database.js'
import { HttpError } from '../errors.js'
import type {
  CreateEventInput,
  EventFilters,
  UpdateEventInput,
} from './events.schemas.js'

/** Turns the database errors we expect into clear messages for the client. */
function toEventError(error: unknown) {
  switch (getDatabaseErrorCode(error)) {
    case DatabaseError.UniqueConstraint:
      return new HttpError(409, 'Event code is already in use')
    case DatabaseError.ForeignKeyConstraint:
      return new HttpError(409, 'An event with bookings cannot be deleted')
    case DatabaseError.RecordNotFound:
      return new HttpError(404, 'Event not found')
    default:
      return error
  }
}

/** Finds past and upcoming events, for admins. */
export function findAllEvents() {
  return prisma.event.findMany({ orderBy: [{ startsAt: 'asc' }, { id: 'asc' }] })
}

const includesText = (text: string, part = '') =>
  text.toLowerCase().includes(part.toLowerCase())

/** Finds upcoming events that match every given filter, soonest first. */
export async function findUpcomingEvents(filters: EventFilters = {}) {
  // On SQLite, "contains" already ignores letter case.
  const events = await prisma.event.findMany({
    where: {
      name: { contains: filters.name },
      venue: { contains: filters.venue },
      category: { contains: filters.category },
      startsAt: { gt: new Date(), gte: filters.from, lte: filters.to },
      priceCents: { gte: filters.minPriceCents, lte: filters.maxPriceCents },
    },
    orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
  })

  // SQL treats % and _ as "anything", so check the text exactly as typed.
  return events.filter(
    (event) =>
      includesText(event.name, filters.name) &&
      includesText(event.venue, filters.venue) &&
      includesText(event.category, filters.category),
  )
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

/** Removes unsold seats. Seats that are already booked are never touched. */
export function removeSeats(id: number, seats: number) {
  return prisma.$transaction(async (tx) => {
    // One update checks and removes, so a booking can't slip in between.
    const { count } = await tx.event.updateMany({
      where: { id, seatsAvailable: { gte: seats } },
      data: { seatsAvailable: { decrement: seats } },
    })
    const event = await tx.event.findUnique({ where: { id } })
    if (!event) throw new HttpError(404, 'Event not found')
    if (count === 0) {
      throw new HttpError(
        409,
        `You can't remove more seats than are available (${event.seatsAvailable})`,
      )
    }
    return event
  })
}
