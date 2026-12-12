import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '../components/EmptyState.tsx'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { Notice } from '../components/Notice.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { BookingDialog } from '../events/BookingDialog.tsx'
import { EventCard } from '../events/EventCard.tsx'
import { EventFilters } from '../events/EventFilters.tsx'
import { toSearchQuery } from '../events/filters.ts'
import { hasStarted } from '../events/hasStarted.ts'
import { formatTickets } from '../format.ts'
import { useApi } from '../hooks/useApi.ts'
import { useApiData } from '../hooks/useApiData.ts'
import { useNow } from '../hooks/useNow.ts'
import type { TicketEvent } from '../types.ts'

export function EventsPage() {
  const callApi = useApi()
  const now = useNow()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<TicketEvent>()
  const [notice, setNotice] = useState('')
  const { data, error, reload } = useApiData<{ events: TicketEvent[] }>(
    `/events/search?${query}`,
  )
  const events = data?.events

  async function book(event: TicketEvent, tickets: number) {
    try {
      await callApi(`/events/${event.id}/book`, {
        method: 'POST',
        body: { tickets },
      })
      setSelected(undefined)
      setNotice(`Booked ${formatTickets(tickets)} for ${event.name}.`)
    } finally {
      // Also after a failure, as someone else may have taken the seats.
      reload()
    }
  }

  return (
    <>
      <PageHeader
        title="Events"
        subtitle="Find something worth going to, and book your seat in seconds."
      />
      <div className="space-y-6">
        <EventFilters onSearch={(values) => setQuery(toSearchQuery(values))} />
        {notice && (
          <Notice>
            {notice}{' '}
            <Link to="/bookings" className="font-medium underline">
              See my bookings
            </Link>
          </Notice>
        )}
        <ErrorMessage message={error} />
        {!events && !error && <EmptyState>Loading events…</EmptyState>}
        {events?.length === 0 && (
          <EmptyState>No upcoming events found.</EmptyState>
        )}
        {events && events.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                hasStarted={hasStarted(event, now)}
                onBook={() => {
                  setNotice('')
                  setSelected(event)
                }}
              />
            ))}
          </ul>
        )}
      </div>
      {selected && (
        <BookingDialog
          // Prefer the reloaded event, which has the latest seat count.
          event={events?.find(({ id }) => id === selected.id) ?? selected}
          onBook={(tickets) => book(selected, tickets)}
          onClose={() => setSelected(undefined)}
        />
      )}
    </>
  )
}
