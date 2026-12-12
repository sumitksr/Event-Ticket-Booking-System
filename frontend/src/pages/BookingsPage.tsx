import { useState } from 'react'
import { BookingCard } from '../bookings/BookingCard.tsx'
import { EmptyState } from '../components/EmptyState.tsx'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { Notice } from '../components/Notice.tsx'
import { PageHeader } from '../components/PageHeader.tsx'
import { TextLink } from '../components/TextLink.tsx'
import { hasStarted } from '../events/hasStarted.ts'
import { formatTickets } from '../format.ts'
import { useApi } from '../hooks/useApi.ts'
import { useApiData } from '../hooks/useApiData.ts'
import { useNow } from '../hooks/useNow.ts'
import type { Booking } from '../types.ts'

export function BookingsPage() {
  const callApi = useApi()
  const now = useNow()
  const [selected, setSelected] = useState<Booking>()
  const [notice, setNotice] = useState('')
  const { data, error, reload } = useApiData<{ bookings: Booking[] }>(
    '/bookings/me',
  )
  const bookings = data?.bookings

  async function cancel(booking: Booking) {
    try {
      await callApi(`/bookings/${booking.id}/cancel`, { method: 'POST' })
      setSelected(undefined)
      setNotice(`Cancelled your booking for ${booking.event.name}.`)
    } finally {
      reload()
    }
  }

  return (
    <>
      <PageHeader
        title="My bookings"
        subtitle="You can cancel a booking until its event starts."
      />
      <div className="space-y-6">
        {notice && <Notice>{notice}</Notice>}
        <ErrorMessage message={error} />
        {!bookings && !error && (
          <EmptyState>Loading bookings…</EmptyState>
        )}
        {bookings?.length === 0 && (
          <EmptyState>
            You have no bookings yet.{' '}
            <TextLink to="/">Find an event</TextLink>
          </EmptyState>
        )}
        {bookings && bookings.length > 0 && (
          <ul className="space-y-4">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                hasStarted={hasStarted(booking.event, now)}
                onCancel={() => {
                  setNotice('')
                  setSelected(booking)
                }}
              />
            ))}
          </ul>
        )}
      </div>
      {selected && (
        <FormDialog
          title="Cancel this booking?"
          submitLabel="Cancel booking"
          closeLabel="Keep it"
          onSubmit={() => cancel(selected)}
          onClose={() => setSelected(undefined)}
        >
          <p className="text-sm text-stone-600">
            Your {formatTickets(selected.tickets)} for {selected.event.name} will
            be released. This can't be undone.
          </p>
        </FormDialog>
      )}
    </>
  )
}
