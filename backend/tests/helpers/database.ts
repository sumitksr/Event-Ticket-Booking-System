import { PrismaClient } from '../../generated/prisma/client.js'

export const prisma = new PrismaClient()

export async function clearDatabase() {
  // Bookings go first because they reference users and events.
  await prisma.booking.deleteMany()
  await prisma.event.deleteMany()
  await prisma.user.deleteMany()
}
