import type { ReactNode } from 'react'
import { formatDateTime } from '../format.ts'
import type { TicketEvent } from '../types.ts'
import { DateTile } from './DateTile.tsx'

interface EventSummaryProps {
  event: TicketEvent
  showCode?: boolean
  /** Extra lines below the date and venue. */
  children: ReactNode
}

/** The date, name and venue at the start of a booking or admin row. */
export function EventSummary({ event, showCode, children }: EventSummaryProps) {
  return (
    <div className="flex min-w-0 flex-1 gap-4">
      <DateTile isoDate={event.startsAt} />
      <div className="min-w-0">
        {showCode && (
          <p className="text-sm break-words text-stone-600">{event.code}</p>
        )}
        <h2 className="text-lg font-semibold break-words">{event.name}</h2>
        <p className="text-sm break-words text-stone-600">
          {formatDateTime(event.startsAt)} · {event.venue}
        </p>
        {children}
      </div>
    </div>
  )
}
