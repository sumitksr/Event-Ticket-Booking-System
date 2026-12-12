import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { clearDatabase, prisma } from './helpers/database.js'

const email = 'asha@example.com'
const password = 'correct-horse-1'

const login = (body: object) => request(app).post('/api/auth/login').send(body)

// Users are created directly so these tests don't depend on registration.
async function createUser(role: 'USER' | 'ADMIN' = 'USER') {
  const passwordHash = await bcrypt.hash(password, 4)
  return prisma.user.create({
    data: { name: 'Asha Rao', email, passwordHash, role },
  })
}

beforeEach(clearDatabase)
afterAll(() => prisma.$disconnect())

describe('POST /api/auth/login', () => {
  it('returns a token and the public user details', async () => {
    const user = await createUser()

    const response = await login({ email, password })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      token: expect.any(String),
      user: { id: user.id, name: 'Asha Rao', email, role: 'USER' },
    })
  })

  it.each(['USER', 'ADMIN'] as const)(
    'signs an expiring token holding the id and role of a %s',
    async (role) => {
      const user = await createUser(role)

      const response = await login({ email, password })

      expect(response.status).toBe(200)
      const payload = jwt.verify(response.body.token, process.env.JWT_SECRET!)
      expect(payload).toEqual({
        sub: String(user.id),
        role,
        iat: expect.any(Number),
        exp: expect.any(Number),
      })
    },
  )

  it('ignores letter case in the email', async () => {
    await createUser()

    const response = await login({ email: 'ASHA@Example.com', password })

    expect(response.status).toBe(200)
  })

  // Both cases share one message, so it never reveals which emails exist.
  it.each([
    ['the password is wrong', { email, password: 'wrong-password' }],
    ['the email is unknown', { email: 'nobody@example.com', password }],
  ])('returns 401 when %s', async (_description, body) => {
    await createUser()

    const response = await login(body)

    expect(response.status).toBe(401)
    expect(response.body).toEqual({ error: 'Invalid email or password' })
  })

  it.each([
    ['email is missing', { password }],
    ['password is missing', { email }],
  ])('returns 400 when %s', async (_description, body) => {
    const response = await login(body)

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
  })
})
