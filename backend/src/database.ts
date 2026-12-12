import { PrismaLibSQL } from '@prisma/adapter-libsql'
import { Prisma, PrismaClient } from '../generated/prisma/client.js'

const tursoUrl = process.env.TURSO_DATABASE_URL

// The live site uses Turso (hosted SQLite). Without it, DATABASE_URL is used.
export const prisma = tursoUrl
  ? new PrismaClient({
      adapter: new PrismaLibSQL({
        url: tursoUrl,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }),
    })
  : new PrismaClient()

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
