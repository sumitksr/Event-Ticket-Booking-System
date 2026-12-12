import { Button } from '../components/Button.tsx'
import { TearLine } from '../components/TearLine.tsx'
import { formatMoney, formatTime } from '../format.ts'
import type { TicketEvent } from '../types.ts'
import { categoryColor } from './categoryColors.ts'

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

/** An event drawn as a ticket: details above the tear line, price below. */
export function EventCard({ event, hasStarted, onBook }: EventCardProps) {
  const isSoldOut = event.seatsAvailable === 0
  const buttonLabel = hasStarted ? 'Started' : isSoldOut ? 'Sold out' : 'Book'
  const hasFewSeats = !isSoldOut && event.seatsAvailable <= FEW_SEATS
  const date = new Date(event.startsAt)

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-shadow hover:shadow-md">
      <div
        className={`flex items-center justify-between gap-4 px-5 py-3 ${categoryColor(event.category)}`}
      >
        <div className="flex items-center gap-3">
          <p className="text-3xl font-bold">{date.getDate()}</p>
          <p className="text-sm leading-tight font-medium">
            {date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            <br />
            {date.toLocaleDateString(undefined, { weekday: 'long' })}
          </p>
        </div>
        <p className="min-w-0 text-sm font-medium break-words capitalize">
          {event.category}
        </p>
      </div>
      <div className="flex-1 px-5 pt-4 pb-2">
        <h2 className="text-lg font-semibold break-words">{event.name}</h2>
        <p className="mt-1 text-sm break-words text-stone-600">
          {formatTime(event.startsAt)} · {event.venue}
        </p>
        {event.description && (
          <p className="mt-3 text-sm break-words text-stone-600">
            {event.description}
          </p>
        )}
      </div>
      <TearLine />
      <div className="flex items-end justify-between gap-4 px-5 pt-2 pb-5">
        <div>
          <p className="text-xl font-semibold">
            {event.priceCents === 0 ? 'Free' : formatMoney(event.priceCents)}
          </p>
          <p
            className={`text-sm ${hasFewSeats ? 'font-semibold text-brand' : 'text-stone-600'}`}
          >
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
