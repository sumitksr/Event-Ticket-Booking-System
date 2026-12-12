import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { bookTickets } from '../src/bookings/bookings.service.js'
import { clearDatabase, prisma } from './helpers/database.js'
import { createEvent, daysFromNow } from './helpers/events.js'
import { createUser } from './helpers/users.js'

type TestUser = Awaited<ReturnType<typeof createUser>>

const UNKNOWN_ID = 999_999

let asha: TestUser
let ravi: TestUser

const book = (eventId: number | string, body: object, user = asha) =>
  request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', user.auth)
    .send(body)

const cancel = (bookingId: number | string, user = asha) =>
  request(app)
    .post(`/api/bookings/${bookingId}/cancel`)
    .set('Authorization', user.auth)

const myBookings = (user = asha) =>
  request(app).get('/api/bookings/me').set('Authorization', user.auth)

/** Saves a booking directly, so tests don't depend on the book endpoint. */
const createBooking = (
  eventId: number,
  changes: { userId?: number; status?: 'CANCELLED'; bookedAt?: Date } = {},
) =>
  prisma.booking.create({
    data: {
      eventId,
      userId: asha.id,
      tickets: 2,
      totalPriceCents: 5000,
      ...changes,
    },
  })

const seatsLeft = async (eventId: number) =>
  (await prisma.event.findUniqueOrThrow({ where: { id: eventId } }))
    .seatsAvailable

beforeEach(async () => {
  await clearDatabase()
  asha = await createUser('asha')
  ravi = await createUser('ravi')
})
afterAll(() => prisma.$disconnect())

describe('bookings without a token', () => {
  it.each([
    ['post', '/api/events/1/book'],
    ['get', '/api/bookings/me'],
    ['post', '/api/bookings/1/cancel'],
  ] as const)('returns 401: %s %s', async (method, path) => {
    const response = await request(app)[method](path)

    expect(response.status).toBe(401)
  })
})

describe('POST /api/events/:id/book', () => {
  it('saves the booking and reduces the seats available', async () => {
    const event = await createEvent({ priceCents: 2500, seatsAvailable: 10 })

    const response = await book(event.id, { tickets: 3 })

    expect(response.status).toBe(201)
    expect(response.body.booking).toEqual({
      id: expect.any(Number),
      userId: asha.id,
      eventId: event.id,
      tickets: 3,
      totalPriceCents: 7500,
      status: 'CONFIRMED',
      bookedAt: expect.any(String),
      cancelledAt: null,
    })
    expect(await prisma.booking.count()).toBe(1)
    expect(await seatsLeft(event.id)).toBe(7)
  })

  it('records when the booking was made', async () => {
    const event = await createEvent()
    const before = Date.now()

    const response = await book(event.id, { tickets: 1 })

    const bookedAt = Date.parse(response.body.booking.bookedAt)
    expect(bookedAt).toBeGreaterThanOrEqual(before)
    expect(bookedAt).toBeLessThanOrEqual(Date.now())
  })

  it('keeps the price at the time of booking when the event price changes', async () => {
    const event = await createEvent({ priceCents: 2500 })
    await book(event.id, { tickets: 2 })
    await prisma.event.update({
      where: { id: event.id },
      data: { priceCents: 4000 },
    })
    await book(event.id, { tickets: 2 })

    const response = await myBookings()

    const totals = response.body.bookings.map(
      (booking: { totalPriceCents: number }) => booking.totalPriceCents,
    )
    expect(totals).toEqual([8000, 5000]) // Newest first.
  })

  it('allows booking every remaining seat', async () => {
    const event = await createEvent({ seatsAvailable: 2 })

    const response = await book(event.id, { tickets: 2 })

    expect(response.status).toBe(201)
    expect(await seatsLeft(event.id)).toBe(0)
  })

  it.each([
    ['missing', undefined],
    ['zero', 0],
    ['negative', -1],
    ['not a whole number', 1.5],
    ['text', '2'],
    ['too large for the database', 10_000_000_000],
  ])('returns 400 when tickets is %s', async (_description, tickets) => {
    const event = await createEvent({ seatsAvailable: 10 })

    const response = await book(event.id, { tickets })

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
    expect(await prisma.booking.count()).toBe(0)
    expect(await seatsLeft(event.id)).toBe(10)
  })

  it.each([
    ['there are too few seats', { seatsAvailable: 1 }, 'Not enough seats available'],
    ['the event is sold out', { seatsAvailable: 0 }, 'Not enough seats available'],
    ['the event has started', { startsAt: daysFromNow(-1) }, 'This event has already started'],
  ])('returns 409 when %s', async (_description, changes, error) => {
    const event = await createEvent(changes)

    const response = await book(event.id, { tickets: 2 })

    expect(response.status).toBe(409)
    expect(response.body).toEqual({ error })
    expect(await prisma.booking.count()).toBe(0)
    expect(await seatsLeft(event.id)).toBe(event.seatsAvailable)
  })

  it('never sells more seats than there are', async () => {
    const event = await createEvent({ seatsAvailable: 3 })

    const responses = await Promise.all(
      Array.from({ length: 5 }, () => book(event.id, { tickets: 1 })),
    )

    const statuses = responses.map((response) => response.status).sort()
    expect(statuses).toEqual([201, 201, 201, 409, 409])
    expect(await prisma.booking.count()).toBe(3)
    expect(await seatsLeft(event.id)).toBe(0)
  })

  it('gives the last seats to only one of two people booking together', async () => {
    const event = await createEvent({ seatsAvailable: 2 })

    const responses = await Promise.all([
      book(event.id, { tickets: 2 }, asha),
      book(event.id, { tickets: 2 }, ravi),
    ])

    const statuses = responses.map((response) => response.status).sort()
    expect(statuses).toEqual([201, 409])
    const winner = responses.find((response) => response.status === 201)!
    const loser = responses.find((response) => response.status === 409)!
    expect(loser.body).toEqual({ error: 'Not enough seats available' })
    expect(await prisma.booking.findMany()).toMatchObject([
      { id: winner.body.booking.id, userId: winner.body.booking.userId },
    ])
    expect(await seatsLeft(event.id)).toBe(0)
  })

  it('gives the seats back if saving the booking fails', async () => {
    const event = await createEvent({ seatsAvailable: 10 })

    // The database refuses a booking for a user that does not exist.
    await expect(bookTickets(UNKNOWN_ID, event.id, 2)).rejects.toThrow()

    expect(await prisma.booking.count()).toBe(0)
    expect(await seatsLeft(event.id)).toBe(10)
  })

  it('stops an admin deleting an event once it has been booked', async () => {
    const admin = await createUser('admin', 'ADMIN')
    const event = await createEvent()
    await book(event.id, { tickets: 1 })

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', admin.auth)

    expect(response.status).toBe(409)
    expect(response.body).toEqual({
      error: 'An event with bookings cannot be deleted',
    })
    expect(await prisma.event.count()).toBe(1)
    expect(await prisma.booking.count()).toBe(1)
  })

  it('returns 404 for an unknown event', async () => {
    const response = await book(UNKNOWN_ID, { tickets: 1 })

    expect(response.status).toBe(404)
    expect(response.body).toEqual({ error: 'Event not found' })
  })

  it('returns 400 for an id that is not a number', async () => {
    const response = await book('abc', { tickets: 1 })

    expect(response.status).toBe(400)
  })
})

describe('GET /api/bookings/me', () => {
  it("lists only the user's own bookings, newest first, with the event", async () => {
    const event = await createEvent()
    const older = await createBooking(event.id, { bookedAt: daysFromNow(-2) })
    const newer = await createBooking(event.id, { status: 'CANCELLED' })
    await createBooking(event.id, { userId: ravi.id })

    const response = await myBookings()

    expect(response.status).toBe(200)
    expect(response.body.bookings).toMatchObject([
      { id: newer.id, status: 'CANCELLED', event: { name: 'Jazz Night' } },
      { id: older.id, status: 'CONFIRMED', event: { name: 'Jazz Night' } },
    ])
  })

  it('returns an empty list when the user has no bookings', async () => {
    const response = await myBookings()

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ bookings: [] })
  })
})

describe('POST /api/bookings/:id/cancel', () => {
  it('marks the booking as cancelled and returns its seats', async () => {
    const event = await createEvent({ seatsAvailable: 10 })
    const booking = await createBooking(event.id)

    const response = await cancel(booking.id)

    expect(response.status).toBe(200)
    expect(response.body.booking).toMatchObject({
      id: booking.id,
      status: 'CANCELLED',
      cancelledAt: expect.any(String),
    })
    expect(await prisma.booking.count()).toBe(1)
    expect(await seatsLeft(event.id)).toBe(12)
  })

  it('cannot cancel the same booking twice', async () => {
    const event = await createEvent({ seatsAvailable: 10 })
    const booking = await createBooking(event.id, { status: 'CANCELLED' })

    const response = await cancel(booking.id)

    expect(response.status).toBe(409)
    expect(response.body).toEqual({ error: 'This booking is already cancelled' })
    expect(await seatsLeft(event.id)).toBe(10)
  })

  it('returns the seats only once when two cancels arrive together', async () => {
    const event = await createEvent({ seatsAvailable: 10 })
    const booking = await createBooking(event.id)

    const responses = await Promise.all([cancel(booking.id), cancel(booking.id)])

    const statuses = responses.map((response) => response.status).sort()
    expect(statuses).toEqual([200, 409])
    expect(await seatsLeft(event.id)).toBe(12)
  })

  it('cannot cancel once the event has started', async () => {
    const event = await createEvent({
      startsAt: daysFromNow(-1),
      seatsAvailable: 10,
    })
    const booking = await createBooking(event.id)

    const response = await cancel(booking.id)

    expect(response.status).toBe(409)
    expect(response.body).toEqual({ error: 'This event has already started' })
    expect(
      await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } }),
    ).toEqual(booking)
    expect(await seatsLeft(event.id)).toBe(10)
  })

  it.each(['USER', 'ADMIN'] as const)(
    "does not let another %s cancel someone's booking",
    async (role) => {
      const other = await createUser('other', role)
      const event = await createEvent({ seatsAvailable: 10 })
      const booking = await createBooking(event.id)

      const response = await cancel(booking.id, other)

      expect(response.status).toBe(403)
      expect(response.body).toEqual({
        error: 'You can only cancel your own bookings',
      })
      expect(
        await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } }),
      ).toEqual(booking)
      expect(await seatsLeft(event.id)).toBe(10)
    },
  )

  it('returns 404 for an unknown booking', async () => {
    const response = await cancel(UNKNOWN_ID)

    expect(response.status).toBe(404)
    expect(response.body).toEqual({ error: 'Booking not found' })
  })

  it('returns 400 for an id that is not a number', async () => {
    const response = await cancel('abc')

    expect(response.status).toBe(400)
  })
})
