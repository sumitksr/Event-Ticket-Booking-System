import { Button } from '../components/Button.tsx'
import { DateTile } from '../components/DateTile.tsx'
import { formatDateTime, formatMoney, formatTickets } from '../format.ts'
import type { Booking } from '../types.ts'

interface BookingCardProps {
  booking: Booking
  hasStarted: boolean
  onCancel: () => void
}

export function BookingCard({ booking, hasStarted, onCancel }: BookingCardProps) {
  const { event } = booking
  const isCancelled = booking.status === 'CANCELLED'

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-4">
        <DateTile isoDate={event.startsAt} />
        <div className="min-w-0">
          <h2 className="text-lg font-semibold break-words">{event.name}</h2>
          <p className="text-sm break-words text-stone-600">
            {formatDateTime(event.startsAt)} · {event.venue}
          </p>
          <p className="mt-2 text-sm font-medium">
            {formatTickets(booking.tickets)} ·{' '}
            {formatMoney(booking.totalPriceCents)}
          </p>
          <p className="text-sm text-stone-600">
            Booked {formatDateTime(booking.bookedAt)}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            isCancelled ? 'bg-stone-100 text-stone-600' : 'bg-emerald-100 text-emerald-900'
          }`}
        >
          {isCancelled ? 'Cancelled' : 'Confirmed'}
        </span>
        {!isCancelled && !hasStarted && (
          <Button
            variant="secondary"
            onClick={onCancel}
            aria-label={`Cancel booking: ${event.name}`}
          >
            Cancel
          </Button>
        )}
      </div>
    </li>
  )
}
