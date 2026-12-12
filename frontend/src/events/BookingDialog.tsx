import { useId, useState } from 'react'
import { Button } from '../components/Button.tsx'
import { FormDialog } from '../components/FormDialog.tsx'
import { inputStyle } from '../components/inputStyle.ts'
import { formatDateTime, formatMoney } from '../format.ts'
import type { TicketEvent } from '../types.ts'

interface BookingDialogProps {
  event: TicketEvent
  onBook: (tickets: number) => Promise<void>
  onClose: () => void
}

export function BookingDialog({ event, onBook, onClose }: BookingDialogProps) {
  const inputId = useId()
  // Kept as text so the box can be empty while someone is typing.
  const [value, setValue] = useState('1')
  const tickets = Number(value)
  const isValid =
    Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable

  return (
    <FormDialog
      title={`Book ${event.name}`}
      submitLabel="Confirm"
      closeLabel="Close"
      onSubmit={() => onBook(tickets)}
      onClose={onClose}
    >
      <p className="text-sm text-stone-600">
        {formatDateTime(event.startsAt)} · {event.venue}
      </p>
      <div>
        <label htmlFor={inputId} className="block text-sm font-medium">
          Number of tickets
        </label>
        <div className="mt-1 flex gap-2">
          <Button
            variant="secondary"
            aria-label="One ticket fewer"
            disabled={tickets <= 1}
            onClick={() => setValue(String(tickets - 1))}
          >
            −
          </Button>
          <input
            id={inputId}
            type="number"
            inputMode="numeric"
            min={1}
            max={event.seatsAvailable}
            step={1}
            required
            autoFocus
            value={value}
            onChange={(change) => setValue(change.target.value)}
            className={`min-w-0 text-center ${inputStyle}`}
          />
          <Button
            variant="secondary"
            aria-label="One ticket more"
            disabled={tickets >= event.seatsAvailable}
            onClick={() => setValue(String(tickets + 1))}
          >
            +
          </Button>
        </div>
        <p className="mt-1 text-sm text-stone-600">
          {event.seatsAvailable} available
        </p>
      </div>
      <p className="flex items-baseline justify-between border-t border-stone-200 pt-4">
        <span>Total</span>
        <output htmlFor={inputId} className="text-xl font-semibold">
          {isValid ? formatMoney(event.priceCents * tickets) : '–'}
        </output>
      </p>
    </FormDialog>
  )
}
