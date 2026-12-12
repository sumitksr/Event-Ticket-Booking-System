import { useState } from 'react'
import { AdminEventRow } from '../admin/AdminEventRow.tsx'
import { EventFormDialog } from '../admin/EventFormDialog.tsx'
import type { RequestOptions } from '../api.ts'
import { Button } from '../components/Button.tsx'
import { ErrorMessage } from '../components/ErrorMessage.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { Notice } from '../components/Notice.tsx'
import { TextField } from '../components/TextField.tsx'
import { useApi } from '../hooks/useApi.ts'
import { useApiData } from '../hooks/useApiData.ts'
import { useNow } from '../hooks/useNow.ts'
import type { TicketEvent } from '../types.ts'

type OpenDialog =
  | { type: 'add' }
  | { type: 'edit' | 'add-seats' | 'remove-seats' | 'delete'; event: TicketEvent }

export function AdminPage() {
  const callApi = useApi()
  const [dialog, setDialog] = useState<OpenDialog>()
  const [notice, setNotice] = useState('')
  const { data, error, reload } = useApiData<{ events: TicketEvent[] }>(
    '/events/all',
  )
  const now = useNow()
  const events = data?.events
  const isPast = (event: TicketEvent) => Date.parse(event.startsAt) <= now
  const upcomingEvents = events?.filter((event) => !isPast(event))
  const pastEvents = events?.filter(isPast).reverse() // Latest first.

  const open = (newDialog: OpenDialog) => {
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

      {dialog?.type === 'add' && (
        <EventFormDialog
          onSave={(body) =>
            save('/events', { method: 'POST', body }, `Added ${body.name}.`)
          }
          onClose={close}
        />
      )}
      {dialog?.type === 'edit' && (
        <EventFormDialog
          event={dialog.event}
          onSave={(body) =>
            save(
              `/events/${dialog.event.id}`,
              { method: 'PUT', body },
              `Saved ${body.name}.`,
            )
          }
          onClose={close}
        />
      )}
      {(dialog?.type === 'add-seats' || dialog?.type === 'remove-seats') && (
        <FormDialog
          title={
            dialog.type === 'add-seats'
              ? `Add seats to ${dialog.event.name}`
              : `Remove seats from ${dialog.event.name}`
          }
          submitLabel={dialog.type === 'add-seats' ? 'Add seats' : 'Remove seats'}
          closeLabel="Close"
          onSubmit={({ seats }) =>
            save(
              `/events/${dialog.event.id}/${dialog.type}`,
              { method: 'POST', body: { seats: Number(seats) } },
              `Updated the seats for ${dialog.event.name}.`,
            )
          }
          onClose={close}
        >
          <TextField
            label={dialog.type === 'add-seats' ? 'Seats to add' : 'Seats to remove'}
            name="seats"
            type="number"
            min={1}
            max={1_000_000}
            hint={`${dialog.event.seatsAvailable} available now.`}
            autoFocus
            required
          />
        </FormDialog>
      )}
      {dialog?.type === 'delete' && (
        <FormDialog
          title={`Delete ${dialog.event.name}?`}
          submitLabel="Delete"
          closeLabel="Keep it"
          onSubmit={() =>
            save(
              `/events/${dialog.event.id}`,
              { method: 'DELETE' },
              `Deleted ${dialog.event.name}.`,
            )
          }
          onClose={close}
        >
          <p className="text-sm text-stone-600">This can't be undone.</p>
        </FormDialog>
      )}
    </>
  )
}
