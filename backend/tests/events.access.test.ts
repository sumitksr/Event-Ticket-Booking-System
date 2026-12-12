import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { clearDatabase, prisma } from './helpers/database.js'
import { createEvent, daysFromNow, userAuth } from './helpers/events.js'

const newEvent = {
  code: 'NEW-1',
  name: 'New event',
  venue: 'City Hall',
  category: 'concert',
  startsAt: daysFromNow(5).toISOString(),
  priceCents: 1000,
  seatsAvailable: 10,
}

type Method = 'get' | 'post' | 'put' | 'delete'
type Endpoint = [method: Method, path: string, body?: object]

const readEndpoints: Endpoint[] = [
  ['get', '/api/events'],
  ['get', '/api/events/search'],
]
// ":id" is replaced with the id of a real event.
const adminEndpoints: Endpoint[] = [
  ['post', '/api/events', newEvent],
  ['put', '/api/events/:id', { name: 'Changed' }],
  ['delete', '/api/events/:id'],
  ['post', '/api/events/:id/add-seats', { seats: 50 }],
]

beforeEach(clearDatabase)
afterAll(() => prisma.$disconnect())

describe('who can use the events endpoints', () => {
  it.each([...readEndpoints, ...adminEndpoints])(
    'returns 401 without a token: %s %s',
    async (method, path, body) => {
      const event = await createEvent()

      const response = await request(app)
        [method](path.replace(':id', String(event.id)))
        .send(body)

      expect(response.status).toBe(401)
      expect(await prisma.event.findMany()).toEqual([event])
    },
  )

  it.each(adminEndpoints)(
    'returns 403 and changes nothing for a normal user: %s %s',
    async (method, path, body) => {
      const event = await createEvent()

      const response = await request(app)
        [method](path.replace(':id', String(event.id)))
        .set('Authorization', userAuth)
        .send(body)

      expect(response.status).toBe(403)
      expect(await prisma.event.findMany()).toEqual([event])
    },
  )
})
