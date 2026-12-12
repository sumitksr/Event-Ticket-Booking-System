import type { RequestOptions } from '../api.ts'
import { FormDialog } from '../components/FormDialog.tsx'
import type { TicketEvent } from '../types.ts'
import { EventFormDialog } from './EventFormDialog.tsx'
import { SeatsDialog } from './SeatsDialog.tsx'

export type AdminDialog =
  | { type: 'add' }
  | { type: 'edit' | 'add-seats' | 'remove-seats' | 'delete'; event: TicketEvent }

interface AdminDialogsProps {
  dialog: AdminDialog
  /** Sends the change, then shows the message if it worked. */
  save: (path: string, options: RequestOptions, message: string) => Promise<void>
  onClose: () => void
}

/** Shows the dialog for the chosen action, and knows which request it sends. */
export function AdminDialogs({ dialog, save, onClose }: AdminDialogsProps) {
  if (dialog.type === 'add') {
    return (
      <EventFormDialog
        onSave={(body) =>
          save('/events', { method: 'POST', body }, `Added ${body.name}.`)
        }
        onClose={onClose}
      />
    )
  }

  const { event } = dialog
  const path = `/events/${event.id}`

  switch (dialog.type) {
    case 'edit':
      return (
        <EventFormDialog
          event={event}
          onSave={(body) =>
            save(path, { method: 'PUT', body }, `Saved ${body.name}.`)
          }
          onClose={onClose}
        />
      )
    case 'add-seats':
    case 'remove-seats':
      return (
        <SeatsDialog
          event={event}
          action={dialog.type === 'add-seats' ? 'add' : 'remove'}
          onSave={(seats) =>
            save(
              `${path}/${dialog.type}`,
              { method: 'POST', body: { seats } },
              `Updated the seats for ${event.name}.`,
            )
          }
          onClose={onClose}
        />
      )
    case 'delete':
      return (
        <FormDialog
          title={`Delete ${event.name}?`}
          submitLabel="Delete"
          closeLabel="Keep it"
          onSubmit={() =>
            save(path, { method: 'DELETE' }, `Deleted ${event.name}.`)
          }
          onClose={onClose}
        >
          <p className="text-sm text-stone-600">This can't be undone.</p>
        </FormDialog>
      )
  }
}
