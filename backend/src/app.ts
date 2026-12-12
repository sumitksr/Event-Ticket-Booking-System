import express from 'express'
import { authRouter } from './auth/auth.routes.js'
import { bookingsRouter } from './bookings/bookings.routes.js'
import { errorHandler } from './errors.js'
import { eventsRouter } from './events/events.routes.js'

// Kept separate from server.ts so tests can use the app without opening a port.
export const app = express()

app.use(express.json())
app.use('/api/auth', authRouter)
app.use('/api/events', eventsRouter)
app.use('/api/bookings', bookingsRouter)
app.use(errorHandler)
