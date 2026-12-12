import { prisma } from '../database.js'
import { HttpError } from '../errors.js'

// Both changes below run in a transaction: throwing an error undoes all of it.

export function bookTickets(userId: number, eventId: number, tickets: number) {
  return prisma.$transaction(async (tx) => {
    // Checking and taking the seats in one step prevents overselling.
    const taken = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets } },
      data: { seatsAvailable: { decrement: tickets } },
    })

    const event = await tx.event.findUnique({ where: { id: eventId } })
    if (!event) throw new HttpError(404, 'Event not found')
    if (event.startsAt <= new Date()) {
      throw new HttpError(409, 'This event has already started')
    }
    if (taken.count === 0) {
      throw new HttpError(409, 'Not enough seats available')
    }

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPriceCents: event.priceCents * tickets,
      },
    })
  })
}

export function findUserBookings(userId: number) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: [{ bookedAt: 'desc' }, { id: 'desc' }],
  })
}

export function cancelBooking(userId: number, bookingId: number) {
  return prisma.$transaction(async (tx) => {
    // Only a confirmed booking matches, so its seats are returned only once.
    const cancelled = await tx.booking.updateMany({
      where: { id: bookingId, userId, status: 'CONFIRMED' },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    })

    const found = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    })
    if (!found) throw new HttpError(404, 'Booking not found')
    const { event, ...booking } = found

    if (booking.userId !== userId) {
      throw new HttpError(403, 'You can only cancel your own bookings')
    }
    if (cancelled.count === 0) {
      throw new HttpError(409, 'This booking is already cancelled')
    }
    if (event.startsAt <= new Date()) {
      throw new HttpError(409, 'This event has already started')
    }

    await tx.event.update({
      where: { id: event.id },
      data: { seatsAvailable: { increment: booking.tickets } },
    })
    return booking
  })
}
