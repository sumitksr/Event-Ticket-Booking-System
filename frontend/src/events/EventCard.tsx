import { Button } from '../components/Button.tsx'
import { DateTile } from '../components/DateTile.tsx'
import { formatDateTime, formatMoney } from '../format.ts'
import type { TicketEvent } from '../types.ts'

const FEW_SEATS = 10

function describeSeats(seats: number) {
  if (seats === 0) return 'No seats left'
  if (seats <= FEW_SEATS) return `Only ${seats} left`
  return `${seats} seats left`
}

interface EventCardProps {
  event: TicketEvent
  hasStarted: boolean
  onBook: () => void
}

export function EventCard({ event, hasStarted, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable === 0
  const buttonLabel = hasStarted ? 'Started' : isSoldOut ? 'Sold out' : 'Book'

  return (
    <li className="flex flex-col rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex gap-4">
        <DateTile isoDate={event.startsAt} />
        <div className="min-w-0">
          <p className="text-sm text-gray-600 capitalize">{event.category}</p>
          <h2 className="text-lg font-semibold break-words">{event.name}</h2>
        </div>
      </div>
      <p className="mt-4 text-sm font-medium">{formatDateTime(event.startsAt)}</p>
      <p className="text-sm break-words text-gray-600">{event.venue}</p>
      {event.description && (
        <p className="mt-3 text-sm break-words text-gray-600">
          {event.description}
        </p>
      )}
      <div className="mt-auto flex items-end justify-between gap-4 pt-5">
        <div>
          <p className="text-lg font-semibold">
            {event.priceCents === 0 ? 'Free' : formatMoney(event.priceCents)}
          </p>
          <p className="text-sm text-gray-600">
            {describeSeats(event.seatsAvailable)}
          </p>
        </div>
        <Button
          onClick={onBook}
          disabled={isSoldOut || hasStarted}
          aria-label={`${buttonLabel}: ${event.name}`}
        >
          {buttonLabel}
        </Button>
      </div>
    </li>
  )
}
