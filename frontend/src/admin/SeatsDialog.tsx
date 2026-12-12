import { FormDialog } from '../components/FormDialog.tsx'
import { TextField } from '../components/TextField.tsx'
import type { TicketEvent } from '../types.ts'

const wording = {
  add: { title: 'Add seats to', submit: 'Add seats', field: 'Seats to add' },
  remove: {
    title: 'Remove seats from',
    submit: 'Remove seats',
    field: 'Seats to remove',
  },
}

interface SeatsDialogProps {
  event: TicketEvent
  action: keyof typeof wording
  onSave: (seats: number) => Promise<void>
  onClose: () => void
}

export function SeatsDialog({ event, action, onSave, onClose }: SeatsDialogProps) {
  const { title, submit, field } = wording[action]

  return (
    <FormDialog
      title={`${title} ${event.name}`}
      submitLabel={submit}
      closeLabel="Close"
      onSubmit={({ seats }) => onSave(Number(seats))}
      onClose={onClose}
    >
      <TextField
        label={field}
        name="seats"
        type="number"
        min={1}
        max={1_000_000}
        hint={`${event.seatsAvailable} available now.`}
        autoFocus
        required
      />
    </FormDialog>
  )
}
