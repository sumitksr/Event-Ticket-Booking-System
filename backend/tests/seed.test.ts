import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { seedDatabase } from '../src/seed.js'
import { clearDatabase, prisma } from './helpers/database.js'

const admin = { email: 'Admin@Example.com', password: 'test-admin-password' }

const login = () => request(app).post('/api/auth/login').send(admin)

beforeEach(clearDatabase)
afterAll(() => prisma.$disconnect())

describe('seedDatabase', () => {
  it('creates an admin who can log in', async () => {
    await seedDatabase(admin)

    const response = await login()

    expect(response.status).toBe(200)
    expect(response.body.user.role).toBe('ADMIN')
  })

  it('adds upcoming sample events, including a sold-out one', async () => {
    await seedDatabase(admin)

    const events = await prisma.event.findMany()
    expect(events.length).toBeGreaterThan(0)
    expect(events.every((event) => event.startsAt > new Date())).toBe(true)
    expect(events.some((event) => event.seatsAvailable === 0)).toBe(true)
  })

  it('can run again without duplicates or overwriting events', async () => {
    await seedDatabase(admin)
    const [event] = await prisma.event.findMany()
    await prisma.event.update({
      where: { id: event!.id },
      data: { name: 'Edited by an admin', seatsAvailable: 1 },
    })
    const before = await prisma.event.findMany()

    await seedDatabase(admin)

    expect(await prisma.user.count()).toBe(1)
    expect(await prisma.event.findMany()).toEqual(before)
  })

  it('rejects a password that is too short', async () => {
    await expect(
      seedDatabase({ ...admin, password: 'short' }),
    ).rejects.toThrow('Password must be at least 8 characters')
    expect(await prisma.user.count()).toBe(0)
  })
})
