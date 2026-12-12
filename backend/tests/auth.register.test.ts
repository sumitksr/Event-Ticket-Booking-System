import bcrypt from 'bcryptjs'
import request from 'supertest'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { app } from '../src/app.js'
import { clearDatabase, prisma } from './helpers/database.js'

const validUser = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  password: 'correct-horse-1',
}

const register = (body: object) =>
  request(app).post('/api/auth/register').send(body)

beforeEach(clearDatabase)
afterAll(() => prisma.$disconnect())

describe('POST /api/auth/register', () => {
  it('creates a user and returns their public details', async () => {
    const response = await register(validUser)

    expect(response.status).toBe(201)
    // toEqual is exact, so this also proves no password or hash is returned.
    expect(response.body).toEqual({
      user: {
        id: expect.any(Number),
        name: 'Asha Rao',
        email: 'asha@example.com',
        role: 'USER',
      },
    })
    expect(await prisma.user.count()).toBe(1)
  })

  it('stores a bcrypt hash instead of the plain password', async () => {
    const response = await register(validUser)

    expect(response.status).toBe(201)
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: validUser.email },
    })
    expect(user.passwordHash).not.toBe(validUser.password)
    expect(await bcrypt.compare(validUser.password, user.passwordHash)).toBe(true)
  })

  it('does not let someone make themselves an admin', async () => {
    const response = await register({ ...validUser, role: 'ADMIN' })

    expect(response.status).toBe(201)
    expect(response.body.user.role).toBe('USER')
    const user = await prisma.user.findUniqueOrThrow({
      where: { email: validUser.email },
    })
    expect(user.role).toBe('USER')
  })

  it('saves the email in lowercase', async () => {
    const response = await register({ ...validUser, email: 'Asha@Example.COM' })

    expect(response.status).toBe(201)
    expect(response.body.user.email).toBe('asha@example.com')
  })

  it.each([
    ['the same email', 'asha@example.com'],
    ['the same email in different letter case', 'ASHA@example.com'],
  ])('rejects %s with 409', async (_description, email) => {
    await prisma.user.create({
      data: { name: 'First', email: validUser.email, passwordHash: 'unused' },
    })

    const response = await register({ ...validUser, email })

    expect(response.status).toBe(409)
    expect(response.body).toEqual({ error: 'Email is already registered' })
    expect(await prisma.user.count()).toBe(1)
  })

  it.each([
    ['name is missing', { name: undefined }],
    ['name is blank', { name: '   ' }],
    ['email is missing', { email: undefined }],
    ['email is invalid', { email: 'not-an-email' }],
    ['password is missing', { password: undefined }],
    ['password is shorter than 8 characters', { password: 'short-1' }],
  ])('returns 400 and saves nothing when %s', async (_description, change) => {
    const response = await register({ ...validUser, ...change })

    expect(response.status).toBe(400)
    expect(response.body).toEqual({ error: expect.any(String) })
    expect(await prisma.user.count()).toBe(0)
  })
})
