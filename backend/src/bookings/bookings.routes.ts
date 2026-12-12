import { Router } from 'express'
import { requireAuth } from '../auth/auth.middleware.js'
import { idSchema, parseInput } from '../validation.js'
import { cancelBooking, findUserBookings } from './bookings.service.js'

export const bookingsRouter = Router()

bookingsRouter.use(requireAuth)

bookingsRouter.get('/me', async (_req, res) => {
  res.json({ bookings: await findUserBookings(res.locals.user.id) })
})

bookingsRouter.post('/:id/cancel', async (req, res) => {
  const id = parseInput(idSchema, req.params.id)
  res.json({ booking: await cancelBooking(res.locals.user.id, id) })
})
