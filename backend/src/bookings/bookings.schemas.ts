import { z } from 'zod'

const MAX_TICKETS = 1_000_000 // Keeps the number within the database's limits.
const message = `Tickets must be a whole number from 1 to ${MAX_TICKETS}`

export const bookTicketsSchema = z.object({
  tickets: z.number(message).int(message).min(1, message).max(MAX_TICKETS, message),
})
