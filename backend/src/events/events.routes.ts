import { Router } from 'express'
import { requireAdmin, requireAuth } from '../auth/auth.middleware.js'
import { bookTicketsSchema } from '../bookings/bookings.schemas.js'
import { bookTickets } from '../bookings/bookings.service.js'
import { idSchema, parseInput } from '../validation.js'
import {
  changeSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from './events.schemas.js'
import {
  addSeats,
  createEvent,
  deleteEvent,
  findAllEvents,
  findUpcomingEvents,
  removeSeats,
  updateEvent,
} from './events.service.js'

export const eventsRouter = Router()

eventsRouter.use(requireAuth)

eventsRouter.get('/', async (_req, res) => {
  res.json({ events: await findUpcomingEvents() })
})

// Includes past events, which the other lists leave out.
eventsRouter.get('/all', requireAdmin, async (_req, res) => {
  res.json({ events: await findAllEvents() })
})

eventsRouter.get('/search', async (req, res) => {
  const filters = parseInput(searchEventsSchema, req.query)
  res.json({ events: await findUpcomingEvents(filters) })
})

eventsRouter.post('/', requireAdmin, async (req, res) => {
  const event = await createEvent(parseInput(createEventSchema, req.body))
  res.status(201).json({ event })
})

eventsRouter.put('/:id', requireAdmin, async (req, res) => {
  const id = parseInput(idSchema, req.params.id)
  const event = await updateEvent(id, parseInput(updateEventSchema, req.body))
  res.json({ event })
})

eventsRouter.delete('/:id', requireAdmin, async (req, res) => {
  await deleteEvent(parseInput(idSchema, req.params.id))
  res.status(204).end()
})

eventsRouter.post('/:id/add-seats', requireAdmin, async (req, res) => {
  const id = parseInput(idSchema, req.params.id)
  const { seats } = parseInput(changeSeatsSchema, req.body)
  res.json({ event: await addSeats(id, seats) })
})

eventsRouter.post('/:id/remove-seats', requireAdmin, async (req, res) => {
  const id = parseInput(idSchema, req.params.id)
  const { seats } = parseInput(changeSeatsSchema, req.body)
  res.json({ event: await removeSeats(id, seats) })
})

eventsRouter.post('/:id/book', async (req, res) => {
  const id = parseInput(idSchema, req.params.id)
  const { tickets } = parseInput(bookTicketsSchema, req.body)
  const booking = await bookTickets(res.locals.user.id, id, tickets)
  res.status(201).json({ booking })
})
