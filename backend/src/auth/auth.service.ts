import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Prisma, type User } from '../../generated/prisma/client.js'
import { config } from '../config.js'
import { prisma } from '../database.js'
import { HttpError } from '../errors.js'
import type { LoginInput, RegisterInput } from './auth.schemas.js'

const HASH_ROUNDS = 10
const TOKEN_LIFETIME = '1d'
const UNIQUE_CONSTRAINT_FAILED = 'P2002'

/** Picks the fields that are safe to return, leaving out the password hash. */
function toPublicUser({ id, name, email, role }: User) {
  return { id, name, email, role }
}

function createToken(user: User) {
  return jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: String(user.id),
    expiresIn: TOKEN_LIFETIME,
  })
}

export async function registerUser({ name, email, password }: RegisterInput) {
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS)

  try {
    const user = await prisma.user.create({ data: { name, email, passwordHash } })
    return toPublicUser(user)
  } catch (error) {
    // Relying on the unique constraint also covers two sign-ups at once.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === UNIQUE_CONSTRAINT_FAILED
    ) {
      throw new HttpError(409, 'Email is already registered')
    }
    throw error
  }
}

export async function loginUser({ email, password }: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email } })

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password')
  }
  return { token: createToken(user), user: toPublicUser(user) }
}
