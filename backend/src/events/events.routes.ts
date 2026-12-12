import { Router } from 'express'
import { requireAdmin, requireAuth } from '../auth/auth.middleware.js'
import { parseBody } from '../validation.js'
import {
  addSeatsSchema,
  createEventSchema,
  eventIdSchema,
  searchEventsSchema,
  updateEventSchema,
} from './events.schemas.js'
import {
  addSeats,
  createEvent,
  deleteEvent,
  findUpcomingEvents,
  updateEvent,
} from './events.service.js'

export const eventsRouter = Router()

eventsRouter.use(requireAuth)

eventsRouter.get('/', async (_req, res) => {
  res.json({ events: await findUpcomingEvents() })
})

eventsRouter.get('/search', async (req, res) => {
  const filters = parseBody(searchEventsSchema, req.query)
  res.json({ events: await findUpcomingEvents(filters) })
})

eventsRouter.post('/', requireAdmin, async (req, res) => {
  const event = await createEvent(parseBody(createEventSchema, req.body))
  res.status(201).json({ event })
})

eventsRouter.put('/:id', requireAdmin, async (req, res) => {
  const id = parseBody(eventIdSchema, req.params.id)
  const event = await updateEvent(id, parseBody(updateEventSchema, req.body))
  res.json({ event })
})

eventsRouter.delete('/:id', requireAdmin, async (req, res) => {
  await deleteEvent(parseBody(eventIdSchema, req.params.id))
  res.status(204).end()
})

eventsRouter.post('/:id/add-seats', requireAdmin, async (req, res) => {
  const id = parseBody(eventIdSchema, req.params.id)
  const { seats } = parseBody(addSeatsSchema, req.body)
  res.json({ event: await addSeats(id, seats) })
})
