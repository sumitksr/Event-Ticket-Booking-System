import { Button } from '../components/Button.tsx'
import { DateTile } from '../components/DateTile.tsx'
import { formatDateTime, formatMoney } from '../format.ts'
import type { TicketEvent } from '../types.ts'

interface AdminEventRowProps {
  event: TicketEvent
  onEdit: () => void
  onAddSeats: () => void
  onRemoveSeats: () => void
  onDelete: () => void
}

export function AdminEventRow({
  event,
  onEdit,
  onAddSeats,
  onRemoveSeats,
  onDelete,
}: AdminEventRowProps) {
  const actions = [
    { label: 'Edit', onClick: onEdit },
    { label: 'Add seats', onClick: onAddSeats },
    { label: 'Remove seats', onClick: onRemoveSeats },
    { label: 'Delete', onClick: onDelete },
  ]

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-stone-200 bg-white p-5 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 gap-4">
        <DateTile isoDate={event.startsAt} />
        <div className="min-w-0">
          <p className="text-sm break-words text-stone-600">{event.code}</p>
          <h2 className="text-lg font-semibold break-words">{event.name}</h2>
          <p className="text-sm break-words text-stone-600">
            {formatDateTime(event.startsAt)} · {event.venue}
          </p>
          <p className="mt-2 text-sm font-medium">
            {formatMoney(event.priceCents)} · {event.seatsAvailable} seats left
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map(({ label, onClick }) => (
          <Button
            key={label}
            variant="secondary"
            className="flex-1 whitespace-nowrap"
            aria-label={`${label}: ${event.name}`}
            onClick={onClick}
          >
            {label}
          </Button>
        ))}
      </div>
    </li>
  )
}
