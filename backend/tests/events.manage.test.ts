import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { clearDatabase, prisma } from './helpers/database.js'
import {
  adminAuth,
  createBooking,
  createEvent,
  daysFromNow,
} from './helpers/events.js'

const UNKNOWN_ID = 999_999

const asAdmin = (
  method: 'post' | 'put' | 'delete',
  path: string,
  body?: object,
) => request(app)[method](path).set('Authorization', adminAuth).send(body)

const findEvent = (id: number) =>
  prisma.event.findUniqueOrThrow({ where: { id } })

beforeEach(clearDatabase)
afterAll(() => prisma.$disconnect())

describe('POST /api/events', () => {
  const validEvent = {
    code: 'CONF-1',
    name: 'Clean Code Summit',
    venue: 'Convention Centre',
    category: 'conference',
    startsAt: daysFromNow(30).toISOString(),
    priceCents: 4999,
    seatsAvailable: 200,
    description: 'A day about readable code.',
  }

  it('adds an event and returns it', async () => {
    const response = await asAdmin('post', '/api/events', validEvent)

    expect(response.status).toBe(201)
    expect(response.body.event).toMatchObject({
      ...validEvent,
      id: expect.any(Number),
    })
    expect(await findEvent(response.body.event.id)).toMatchObject({
      ...validEvent,
      startsAt: new Date(validEvent.startsAt),
    })
  })

  it('allows a free event without a description', async () => {
    const response = await asAdmin('post', '/api/events', {
      ...validEvent,
      priceCents: 0,
      description: undefined,
    })

    expect(response.status).toBe(201)
    expect(response.body.event).toMatchObject({
      priceCents: 0,
      description: null,
    })
  })

  it('saves the event code in capitals', async () => {
    const response = await asAdmin('post', '/api/events', {
      ...validEvent,
      code: 'conf-1',
    })

    expect(response.status).toBe(201)
    expect(response.body.event.code).toBe('CONF-1')
  })

  it.each([
    ['already used', 'CONF-1'],
    ['already used in different letter case', 'conf-1'],
  ])('rejects an event code that is %s', async (_description, code) => {
    await createEvent({ code: 'CONF-1' })

    const response = await asAdmin('post', '/api/events', { ...validEvent, code })

    expect(response.status).toBe(409)
    expect(response.body).toEqual({ error: 'Event code is already in use' })
    expect(await prisma.event.count()).toBe(1)
  })

  it.each([
    ['code is missing', { code: undefined }],
    ['code is blank', { code: '  ' }],
    ['name is missing', { name: undefined }],
    ['venue is missing', { venue: undefined }],
    ['category is missing', { category: undefined }],
    ['date is missing', { startsAt: undefined }],
    ['date is invalid', { startsAt: 'next friday' }],
    ['price is missing', { priceCents: undefined }],
    ['price is negative', { priceCents: -1 }],
    ['price is not whole cents', { priceCents: 49.99 }],
    ['seats are missing', { seatsAvailable: undefined }],
    ['seats are negative', { seatsAvailable: -1 }],
    ['seats are not a whole number', { seatsAvailable: 1.5 }],
  ])('returns 400 and saves nothing when %s', async (_description, change) => {
    const response = await asAdmin('post', '/api/events', {
      ...validEvent,
      ...change,
    })

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
    expect(await prisma.event.count()).toBe(0)
  })
})

describe('PUT /api/events/:id', () => {
  it('updates every detail that is sent', async () => {
    const event = await createEvent()
    const changes = {
      code: 'BLUES-1',
      name: 'Blues Night',
      venue: 'Town Hall',
      category: 'theatre',
      startsAt: daysFromNow(40).toISOString(),
      priceCents: 3000,
      seatsAvailable: 80,
      description: 'Now with more blues.',
    }

    const response = await asAdmin('put', `/api/events/${event.id}`, changes)

    expect(response.status).toBe(200)
    expect(response.body.event).toMatchObject({ ...changes, id: event.id })
    expect(await findEvent(event.id)).toMatchObject({
      ...changes,
      startsAt: new Date(changes.startsAt),
    })
  })

  it('leaves details that are not sent unchanged', async () => {
    const event = await createEvent()

    const response = await asAdmin('put', `/api/events/${event.id}`, {
      name: 'Blues Night',
    })

    expect(response.status).toBe(200)
    expect(await findEvent(event.id)).toEqual({
      ...event,
      name: 'Blues Night',
      updatedAt: expect.any(Date),
    })
  })

  it('lets an event keep its own code', async () => {
    const event = await createEvent({ code: 'JAZZ-1' })

    const response = await asAdmin('put', `/api/events/${event.id}`, {
      code: 'JAZZ-1',
      name: 'Blues Night',
    })

    expect(response.status).toBe(200)
  })

  it.each(['TAKEN', 'taken'])(
    "rejects another event's code: %s",
    async (code) => {
      await createEvent({ code: 'TAKEN' })
      const event = await createEvent({ code: 'JAZZ-1' })

      const response = await asAdmin('put', `/api/events/${event.id}`, { code })

      expect(response.status).toBe(409)
      expect(response.body).toEqual({ error: 'Event code is already in use' })
      expect(await findEvent(event.id)).toEqual(event)
    },
  )

  it('does not change the total of existing bookings', async () => {
    const event = await createEvent({ priceCents: 2500 })
    const booking = await createBooking(event.id)

    const response = await asAdmin('put', `/api/events/${event.id}`, {
      priceCents: 9900,
    })

    expect(response.status).toBe(200)
    expect(
      await prisma.booking.findUniqueOrThrow({ where: { id: booking.id } }),
    ).toEqual(booking)
  })

  it.each([
    ['name is blank', { name: ' ' }],
    ['date is invalid', { startsAt: 'next friday' }],
    ['price is negative', { priceCents: -1 }],
    ['seats are negative', { seatsAvailable: -1 }],
  ])('returns 400 and changes nothing when %s', async (_description, change) => {
    const event = await createEvent()

    const response = await asAdmin('put', `/api/events/${event.id}`, change)

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
    expect(await findEvent(event.id)).toEqual(event)
  })
})

describe('DELETE /api/events/:id', () => {
  it('deletes an event that has no bookings', async () => {
    const event = await createEvent()

    const response = await asAdmin('delete', `/api/events/${event.id}`)

    expect(response.status).toBe(204)
    expect(await prisma.event.count()).toBe(0)
  })

  it.each(['CONFIRMED', 'CANCELLED'] as const)(
    'keeps an event that has a %s booking',
    async (status) => {
      const event = await createEvent()
      await createBooking(event.id, status)

      const response = await asAdmin('delete', `/api/events/${event.id}`)

      expect(response.status).toBe(409)
      expect(response.body).toEqual({
        error: 'An event with bookings cannot be deleted',
      })
      expect(await prisma.event.count()).toBe(1)
    },
  )
})

describe('POST /api/events/:id/add-seats', () => {
  it('adds the seats to those already available', async () => {
    const event = await createEvent({ seatsAvailable: 100 })

    const response = await asAdmin('post', `/api/events/${event.id}/add-seats`, {
      seats: 50,
    })

    expect(response.status).toBe(200)
    expect(response.body.event).toMatchObject({
      id: event.id,
      seatsAvailable: 150,
    })
    expect((await findEvent(event.id)).seatsAvailable).toBe(150)
  })

  it('counts every request when several arrive at once', async () => {
    const event = await createEvent({ seatsAvailable: 100 })

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        asAdmin('post', `/api/events/${event.id}/add-seats`, { seats: 10 }),
      ),
    )

    expect(responses.map((response) => response.status)).toEqual(
      Array(5).fill(200),
    )
    expect((await findEvent(event.id)).seatsAvailable).toBe(150)
  })

  it.each([
    ['missing', undefined],
    ['zero', 0],
    ['negative', -5],
    ['not a whole number', 1.5],
    ['text', '50'],
  ])('returns 400 and adds nothing when seats is %s', async (_description, seats) => {
    const event = await createEvent({ seatsAvailable: 100 })

    const response = await asAdmin('post', `/api/events/${event.id}/add-seats`, {
      seats,
    })

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
    expect((await findEvent(event.id)).seatsAvailable).toBe(100)
  })
})

describe('event ids', () => {
  const endpoints = [
    ['put', '', { name: 'Changed' }],
    ['delete', '', undefined],
    ['post', '/add-seats', { seats: 10 }],
  ] as const

  // Checking the message matters: a missing route also returns 404.
  it.each(endpoints)(
    'returns 404 for an unknown event: %s /api/events/:id%s',
    async (method, suffix, body) => {
      const response = await asAdmin(
        method,
        `/api/events/${UNKNOWN_ID}${suffix}`,
        body,
      )

      expect(response.status).toBe(404)
      expect(response.body).toEqual({ error: 'Event not found' })
    },
  )

  it.each(endpoints)(
    'returns 400 for an id that is not a number: %s /api/events/:id%s',
    async (method, suffix, body) => {
      const response = await asAdmin(method, `/api/events/abc${suffix}`, body)

      expect(response.status).toBe(400)
      expect(response.body).toEqual({ error: expect.any(String) })
    },
  )
})
