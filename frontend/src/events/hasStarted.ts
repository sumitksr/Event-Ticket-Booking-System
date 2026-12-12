import type { TicketEvent } from '../types.ts'

/** Pass the time from useNow, so the answer updates while the page is open. */
export const hasStarted = (event: TicketEvent, now: number) =>
  Date.parse(event.startsAt) <= now
