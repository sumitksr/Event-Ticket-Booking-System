import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { clearDatabase, prisma } from './helpers/database.js'
import { createEvent, daysFromNow, userAuth } from './helpers/events.js'

const get = (path: string, query: Record<string, string> = {}) =>
  request(app).get(path).query(query).set('Authorization', userAuth)

const codesIn = (response: { body: { events: { code: string }[] } }) =>
  response.body.events.map((event) => event.code)

beforeEach(clearDatabase)
afterAll(() => prisma.$disconnect())

describe('GET /api/events', () => {
  it('returns the details of each event', async () => {
    const event = await createEvent()

    const response = await get('/api/events')

    expect(response.status).toBe(200)
    expect(response.body.events).toHaveLength(1)
    expect(response.body.events[0]).toMatchObject({
      id: event.id,
      code: 'JAZZ-1',
      name: 'Jazz Night',
      venue: 'City Hall',
      category: 'concert',
      startsAt: event.startsAt.toISOString(),
      priceCents: 2500,
      seatsAvailable: 100,
    })
  })

  it('lists only upcoming events, soonest first', async () => {
    await createEvent({ code: 'LATER', startsAt: daysFromNow(20) })
    await createEvent({ code: 'PAST', startsAt: daysFromNow(-1) })
    await createEvent({ code: 'SOON', startsAt: daysFromNow(1) })

    const response = await get('/api/events')

    expect(response.status).toBe(200)
    expect(codesIn(response)).toEqual(['SOON', 'LATER'])
  })

  it('includes sold-out events', async () => {
    await createEvent({ code: 'SOLD-OUT', seatsAvailable: 0 })

    const response = await get('/api/events')

    expect(response.status).toBe(200)
    expect(codesIn(response)).toEqual(['SOLD-OUT'])
  })

  it('returns an empty list when there are no events', async () => {
    const response = await get('/api/events')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ events: [] })
  })
})

describe('GET /api/events/search', () => {
  const jazzStart = daysFromNow(10)
  const footballStart = daysFromNow(20)
  const codingStart = daysFromNow(30)

  beforeEach(async () => {
    await createEvent({ code: 'JAZZ', startsAt: jazzStart, priceCents: 2500 })
    await createEvent({
      code: 'FOOTBALL',
      name: 'Cup Final',
      venue: 'National Stadium',
      category: 'sports',
      startsAt: footballStart,
      priceCents: 5000,
    })
    await createEvent({
      code: 'CODING',
      name: 'Clean Code Summit',
      venue: 'City Convention Centre',
      category: 'conference',
      startsAt: codingStart,
      priceCents: 10000,
    })
    await createEvent({ code: 'PAST-JAZZ', startsAt: daysFromNow(-1) })
  })

  // Date and price limits match an event exactly, proving they are inclusive.
  it.each([
    ['part of the name', { name: 'jazz' }, ['JAZZ']],
    ['part of the venue', { venue: 'CITY' }, ['JAZZ', 'CODING']],
    ['category, ignoring letter case', { category: 'Sports' }, ['FOOTBALL']],
    ['earliest date', { from: footballStart.toISOString() }, ['FOOTBALL', 'CODING']],
    ['latest date', { to: footballStart.toISOString() }, ['JAZZ', 'FOOTBALL']],
    [
      'date range',
      { from: footballStart.toISOString(), to: footballStart.toISOString() },
      ['FOOTBALL'],
    ],
    ['lowest price', { minPriceCents: '5000' }, ['FOOTBALL', 'CODING']],
    ['highest price', { maxPriceCents: '5000' }, ['JAZZ', 'FOOTBALL']],
    [
      'price range',
      { minPriceCents: '2501', maxPriceCents: '9999' },
      ['FOOTBALL'],
    ],
    ['several filters at once', { venue: 'city', maxPriceCents: '5000' }, ['JAZZ']],
    ['no filters, giving every upcoming event', {}, ['JAZZ', 'FOOTBALL', 'CODING']],
    ['something that matches nothing', { name: 'opera' }, []],
  ])('finds events by %s', async (_description, query, expectedCodes) => {
    const response = await get('/api/events/search', query)

    expect(response.status).toBe(200)
    expect(codesIn(response)).toEqual(expectedCodes)
  })

  it.each([
    ['a date is invalid', { from: 'next-friday' }],
    ['a date has no time', { to: '2030-05-10' }],
    ['a price is not a number', { minPriceCents: 'cheap' }],
    ['a price is negative', { maxPriceCents: '-1' }],
  ])('returns 400 when %s', async (_description, query) => {
    const response = await get('/api/events/search', query)

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
  })
})
