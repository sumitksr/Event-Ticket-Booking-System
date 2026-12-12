import type { FormValues } from '../components/FormDialog.tsx'

const MINUTE_IN_MS = 60_000

/** Formats a date the way a datetime-local input needs it, in local time. */
export function toDateTimeInput(date: string | number) {
  const value = new Date(date)
  const local = value.getTime() - value.getTimezoneOffset() * MINUTE_IN_MS
  return new Date(local).toISOString().slice(0, 'YYYY-MM-DDTHH:mm'.length)
}

/** Turns the form's text values into the event the API expects. */
export function toEventRequest(values: FormValues) {
  return {
    code: values.code,
    name: values.name,
    venue: values.venue,
    category: values.category,
    startsAt: new Date(values.startsAt).toISOString(),
    priceCents: Math.round(Number(values.price) * 100),
    // Editing leaves seats out, so it can't undo bookings made meanwhile.
    ...(values.seatsAvailable !== undefined && {
      seatsAvailable: Number(values.seatsAvailable),
    }),
    description: values.description.trim() || null,
  }
}

export type EventRequest = ReturnType<typeof toEventRequest>
