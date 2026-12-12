import { z } from 'zod'

// Upper limits keep values well inside the database's 32-bit integers.
const MAX_ID = 2_147_483_647
const MAX_PRICE_CENTS = 100_000_000
const MAX_SEATS = 1_000_000

const requiredText = (label: string) =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`)

const wholeNumber = (label: string, min: number, max: number) => {
  const message = `${label} must be a whole number from ${min} to ${max}`
  return z.number(message).int(message).min(min, message).max(max, message)
}

const dateTime = (label: string) =>
  z.iso
    .datetime({
      offset: true,
      error: `${label} must be a date and time such as 2030-05-10T18:00:00Z`,
    })
    .transform((value) => new Date(value))

/** Query values arrive as text, so check for digits before converting. */
const priceInQuery = (label: string) =>
  z
    .string()
    .regex(/^\d+$/, `${label} must be a whole number of cents`)
    .transform(Number)
    .pipe(wholeNumber(label, 0, MAX_PRICE_CENTS))

export const eventIdSchema = z.coerce
  .number('Event id must be a number')
  .int('Event id must be a whole number')
  .min(1, 'Event id must be at least 1')
  .max(MAX_ID, 'Event id is too large')

export const createEventSchema = z.object({
  // Codes are saved in capitals so letter case never creates a duplicate.
  code: requiredText('Event code').toUpperCase(),
  name: requiredText('Name'),
  venue: requiredText('Venue'),
  category: requiredText('Category'),
  startsAt: dateTime('Start'),
  priceCents: wholeNumber('Price in cents', 0, MAX_PRICE_CENTS),
  seatsAvailable: wholeNumber('Seats available', 0, MAX_SEATS),
  description: z.string('Description must be text').trim().nullish(),
})

export const updateEventSchema = createEventSchema.partial()

export const addSeatsSchema = z.object({
  seats: wholeNumber('Seats', 1, MAX_SEATS),
})

export const searchEventsSchema = z
  .object({
    name: z.string().trim(),
    venue: z.string().trim(),
    category: z.string().trim(),
    from: dateTime('From'),
    to: dateTime('To'),
    minPriceCents: priceInQuery('Minimum price'),
    maxPriceCents: priceInQuery('Maximum price'),
  })
  .partial()

export type CreateEventInput = z.infer<typeof createEventSchema>
export type UpdateEventInput = z.infer<typeof updateEventSchema>
export type EventFilters = z.infer<typeof searchEventsSchema>
