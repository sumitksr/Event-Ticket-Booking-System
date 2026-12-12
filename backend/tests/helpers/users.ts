import type { Role } from '../../generated/prisma/client.js'
import { createToken } from '../../src/auth/auth.tokens.js'
import { prisma } from './database.js'

/** Saves a user and returns their id with a ready-to-use auth header. */
export async function createUser(name: string, role: Role = 'USER') {
  const user = await prisma.user.create({
    data: { name, email: `${name}@example.com`, passwordHash: 'unused', role },
  })
  return { id: user.id, auth: `Bearer ${createToken(user)}` }
}
