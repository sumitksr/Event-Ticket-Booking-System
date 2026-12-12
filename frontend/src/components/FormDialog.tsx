import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { Button } from './Button.tsx'
import { ErrorMessage } from './ErrorMessage.tsx'

interface FormDialogProps {
  title: string
  submitLabel: string
  closeLabel: string
  /** Any error it throws is shown in the dialog, which then stays open. */
  onSubmit: () => Promise<void>
  onClose: () => void
  children: ReactNode
}

/** A small modal form. The browser handles Escape and keeps focus inside. */
export function FormDialog({
  title,
  submitLabel,
  closeLabel,
  onSubmit,
  onClose,
  children,
}: FormDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      await onSubmit()
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg bg-white p-6 text-gray-900 backdrop:bg-black/50"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        {children}
        <ErrorMessage message={error} />
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>
            {closeLabel}
          </Button>
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait…' : submitLabel}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
