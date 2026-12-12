import { useState } from 'react'
import { Link } from 'react-router'
import { BookingCard } from '../bookings/BookingCard.tsx'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { Notice } from '../components/Notice.tsx'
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
      <h1 className="text-2xl font-semibold">My bookings</h1>
      <div className="mt-6 space-y-6">
        {notice && <Notice>{notice}</Notice>}
        <ErrorMessage message={error} />
        {!bookings && !error && (
          <p className="text-stone-600">Loading bookings…</p>
        )}
        {bookings?.length === 0 && (
          <p className="text-stone-600">
            You have no bookings yet.{' '}
            <Link to="/" className="font-medium text-brand underline">
              Find an event
            </Link>
          </p>
        )}
        {bookings && bookings.length > 0 && (
          <ul className="space-y-4">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                hasStarted={Date.parse(booking.event.startsAt) <= now}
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
