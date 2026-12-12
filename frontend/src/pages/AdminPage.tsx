import { useState } from 'react'
import { AdminDialogs, type AdminDialog } from '../admin/AdminDialogs.tsx'
import { AdminEventRow } from '../admin/AdminEventRow.tsx'
import type { RequestOptions } from '../api.ts'
import { Button } from '../components/Button.tsx'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { Notice } from '../components/Notice.tsx'
import { hasStarted } from '../events/hasStarted.ts'
import { useApi } from '../hooks/useApi.ts'
import { useApiData } from '../hooks/useApiData.ts'
import { useNow } from '../hooks/useNow.ts'
import type { TicketEvent } from '../types.ts'

export function AdminPage() {
  const callApi = useApi()
  const [dialog, setDialog] = useState<AdminDialog>()
  const [notice, setNotice] = useState('')
  const { data, error, reload } = useApiData<{ events: TicketEvent[] }>(
    '/events/all',
  )
  const now = useNow()
  const events = data?.events
  const isPast = (event: TicketEvent) => hasStarted(event, now)
  const upcomingEvents = events?.filter((event) => !isPast(event))
  const pastEvents = events?.filter(isPast).reverse() // Latest first.

  const open = (newDialog: AdminDialog) => {
    setNotice('')
    setDialog(newDialog)
  }
  const close = () => setDialog(undefined)

  /** Sends a change. If it fails, the open dialog shows the API's error. */
  async function save(path: string, options: RequestOptions, message: string) {
    await callApi(path, options)
    close()
    setNotice(message)
    reload()
  }

  const eventList = (listedEvents: TicketEvent[]) => (
    <ul className="space-y-4">
      {listedEvents.map((event) => (
        <AdminEventRow
          key={event.id}
          event={event}
          onEdit={() => open({ type: 'edit', event })}
          onAddSeats={() => open({ type: 'add-seats', event })}
          onRemoveSeats={() => open({ type: 'remove-seats', event })}
          onDelete={() => open({ type: 'delete', event })}
        />
      ))}
    </ul>
  )

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Manage events</h1>
        <Button onClick={() => open({ type: 'add' })}>Add event</Button>
      </div>
      <div className="mt-6 space-y-6">
        {notice && <Notice>{notice}</Notice>}
        <ErrorMessage message={error} />
        {!events && !error && <p className="text-stone-600">Loading events…</p>}
        {upcomingEvents?.length === 0 && (
          <p className="text-stone-600">There are no upcoming events.</p>
        )}
        {upcomingEvents && upcomingEvents.length > 0 && eventList(upcomingEvents)}
        {pastEvents && pastEvents.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Past events</h2>
            {eventList(pastEvents)}
          </section>
        )}
      </div>

      {dialog && <AdminDialogs dialog={dialog} save={save} onClose={close} />}
    </>
  )
}
