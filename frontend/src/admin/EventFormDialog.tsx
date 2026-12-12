import { useId } from 'react'
import { CategoryField } from '../components/CategoryField.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { TextField } from '../components/TextField.tsx'
import { useNow } from '../hooks/useNow.ts'
import type { TicketEvent } from '../types.ts'
import { toDateTimeInput, toEventRequest, type EventRequest } from './eventForm.ts'

interface EventFormDialogProps {
  /** The event to edit. Leave it out to add a new one. */
  event?: TicketEvent
  onSave: (request: EventRequest) => Promise<void>
  onClose: () => void
}

export function EventFormDialog({ event, onSave, onClose }: EventFormDialogProps) {
  const descriptionId = useId()
  const now = useNow()
  // A past event keeps its date, but no other event can be moved into the past.
  const isPast = event !== undefined && Date.parse(event.startsAt) <= now

  return (
    <FormDialog
      title={event ? 'Edit event' : 'Add event'}
      submitLabel={event ? 'Save changes' : 'Add event'}
      closeLabel="Close"
      size="large"
      onSubmit={(values) => onSave(toEventRequest(values))}
      onClose={onClose}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Event code" name="code" defaultValue={event?.code} required />
        <TextField label="Name" name="name" defaultValue={event?.name} required />
        <TextField label="Venue" name="venue" defaultValue={event?.venue} required />
        <CategoryField defaultValue={event?.category} required />
        <TextField
          label="Date and time"
          name="startsAt"
          type="datetime-local"
          min={isPast ? undefined : toDateTimeInput(now)}
          max="9999-12-31T23:59"
          defaultValue={event && toDateTimeInput(event.startsAt)}
          required
        />
        <TextField
          label="Ticket price ($)"
          name="price"
          type="number"
          min={0}
          max={1_000_000}
          step={0.01}
          defaultValue={event && event.priceCents / 100}
          required
        />
        {!event && (
          <TextField
            label="Seats available"
            name="seatsAvailable"
            type="number"
            min={0}
            max={1_000_000}
            required
          />
        )}
      </div>
      <div>
        <label htmlFor={descriptionId} className="block text-sm font-medium">
          Description (optional)
        </label>
        <textarea
          id={descriptionId}
          name="description"
          rows={3}
          defaultValue={event?.description ?? ''}
          className="mt-1 w-full rounded-md border border-stone-400 bg-white px-3 py-2 focus:border-brand focus:outline-1 focus:outline-brand"
        />
      </div>
    </FormDialog>
  )
}
