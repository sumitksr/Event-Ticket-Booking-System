import { Prisma, PrismaClient } from '../generated/prisma/client.js'

export const prisma = new PrismaClient()

export const DatabaseError = {
  UniqueConstraint: 'P2002',
  ForeignKeyConstraint: 'P2003',
  RecordNotFound: 'P2025',
} as const

/** Returns Prisma's code for a failed query, or undefined for other errors. */
export function getDatabaseErrorCode(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError
    ? error.code
    : undefined
}
