import { Button } from '../components/Button.tsx'
import { EventSummary } from '../components/EventSummary.tsx'
import { formatMoney } from '../format.ts'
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
    { label: 'Edit', onClick: onEdit, variant: 'secondary' },
    { label: 'Add seats', onClick: onAddSeats, variant: 'secondary' },
    { label: 'Remove seats', onClick: onRemoveSeats, variant: 'secondary' },
    { label: 'Delete', onClick: onDelete, variant: 'danger' },
  ] as const

  return (
    <li className="flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 lg:flex-row lg:items-center">
      <EventSummary event={event} showCode>
        <p className="mt-2 text-sm font-medium">
          {formatMoney(event.priceCents)} · {event.seatsAvailable} seats left
        </p>
      </EventSummary>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        {actions.map(({ label, onClick, variant }) => (
          <Button
            key={label}
            variant={variant}
            className="flex-1 text-sm whitespace-nowrap"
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
