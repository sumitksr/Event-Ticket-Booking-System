export interface TicketEvent {
  id: number
  code: string
  name: string
  venue: string
  category: string
  startsAt: string
  priceCents: number
  seatsAvailable: number
  description: string | null
}

export interface Booking {
  id: number
  tickets: number
  totalPriceCents: number
  status: 'CONFIRMED' | 'CANCELLED'
  bookedAt: string
  event: TicketEvent
}
