import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { requireAdmin, requireAuth } from '../src/auth/auth.middleware.js'
import { errorHandler } from '../src/errors.js'
import { clearDatabase, prisma } from './helpers/database.js'

const secret = process.env.JWT_SECRET!

// A tiny app, so the checks are tested without depending on a real feature.
const protectedApp = express()
protectedApp.get('/private', requireAuth, (_req, res) => {
  res.json(res.locals.user)
})
protectedApp.get('/admin', requireAuth, requireAdmin, (_req, res) => {
  res.json(res.locals.user)
})
protectedApp.use(errorHandler)

const signToken = (role: 'USER' | 'ADMIN') =>
  jwt.sign({ role }, secret, { subject: '7', expiresIn: '1h' })

const get = (path: string, authorization?: string) => {
  const pending = request(protectedApp).get(path)
  return authorization ? pending.set('Authorization', authorization) : pending
}

describe('requireAuth', () => {
  beforeEach(clearDatabase)
  afterAll(() => prisma.$disconnect())

  it('accepts a token from login and passes on who the user is', async () => {
    const password = 'correct-horse-1'
    const user = await prisma.user.create({
      data: {
        name: 'Asha Rao',
        email: 'asha@example.com',
        passwordHash: await bcrypt.hash(password, 4),
      },
    })
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password })

    const response = await get('/private', `Bearer ${login.body.token}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ id: user.id, role: 'USER' })
  })

  it.each([
    ['there is no Authorization header', undefined],
    ['the header is not a Bearer token', `Basic ${signToken('USER')}`],
    ['the token is not a JWT', 'Bearer not-a-token'],
    [
      'the token was signed with another secret',
      `Bearer ${jwt.sign({ role: 'ADMIN' }, 'another-secret', { subject: '7' })}`,
    ],
    [
      'the token is unsigned',
      `Bearer ${jwt.sign({ role: 'ADMIN' }, '', { subject: '7', algorithm: 'none' })}`,
    ],
    [
      'the token has expired',
      `Bearer ${jwt.sign({ role: 'USER' }, secret, { subject: '7', expiresIn: -1 })}`,
    ],
  ])('returns 401 when %s', async (_description, authorization) => {
    const response = await get('/private', authorization)

    expect(response.status).toBe(401)
    expect(response.body).toEqual({ error: 'Please log in to continue' })
  })
})

describe('requireAdmin', () => {
  it('lets an admin through', async () => {
    const response = await get('/admin', `Bearer ${signToken('ADMIN')}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ id: 7, role: 'ADMIN' })
  })

  it('returns 403 for a logged-in user who is not an admin', async () => {
    const response = await get('/admin', `Bearer ${signToken('USER')}`)

    expect(response.status).toBe(403)
    expect(response.body).toEqual({ error: 'Admin access is required' })
  })

  it('returns 401 when nobody is logged in', async () => {
    const response = await get('/admin')

    expect(response.status).toBe(401)
  })
})
