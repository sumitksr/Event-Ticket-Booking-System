import { createToken } from '../../src/auth/auth.tokens.js'
import { prisma } from './database.js'

export const adminAuth = `Bearer ${createToken({ id: 1, role: 'ADMIN' })}`
export const userAuth = `Bearer ${createToken({ id: 2, role: 'USER' })}`

/** Dates are relative to now so the tests keep working in the future. */
export const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000)

const defaultEvent = {
  name: 'Jazz Night',
  venue: 'City Hall',
  category: 'concert',
  priceCents: 2500,
  seatsAvailable: 100,
}

type EventChanges = Partial<typeof defaultEvent> & {
  code?: string
  startsAt?: Date
}

/** Saves an event directly, so tests don't depend on the create endpoint. */
export const createEvent = (changes: EventChanges = {}) =>
  prisma.event.create({
    data: {
      ...defaultEvent,
      code: 'JAZZ-1',
      startsAt: daysFromNow(10),
      ...changes,
    },
  })

/** Saves a booking for the event, made by a new user. */
export const createBooking = (
  eventId: number,
  status: 'CONFIRMED' | 'CANCELLED' = 'CONFIRMED',
) =>
  prisma.booking.create({
    data: {
      tickets: 2,
      totalPriceCents: 5000,
      status,
      event: { connect: { id: eventId } },
      user: {
        create: {
          name: 'Asha Rao',
          email: 'asha@example.com',
          passwordHash: 'unused',
        },
      },
    },
  })
