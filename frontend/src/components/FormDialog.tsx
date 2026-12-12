import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { Button } from './Button.tsx'
import { ErrorMessage } from './ErrorMessage.tsx'

export type FormValues = Record<string, string>

const widths = { small: 'max-w-sm', large: 'max-w-xl' }

interface FormDialogProps {
  title: string
  submitLabel: string
  closeLabel: string
  size?: keyof typeof widths
  /**
   * Receives the values of the named fields. Any error it throws is shown in
   * the dialog, which then stays open.
   */
  onSubmit: (values: FormValues) => Promise<void>
  onClose: () => void
  children: ReactNode
}

/** A small modal form. The browser handles Escape and keeps focus inside. */
export function FormDialog({
  title,
  submitLabel,
  closeLabel,
  size = 'small',
  onSubmit,
  onClose,
  children,
}: FormDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const errorBox = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  // On phones a long form can leave the error outside the visible part.
  useEffect(() => {
    if (error) errorBox.current?.scrollIntoView({ block: 'center' })
  }, [error])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setIsSubmitting(true)
    try {
      await onSubmit(values as FormValues)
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
      className={`m-auto w-[calc(100%-2rem)] rounded-lg bg-white p-6 text-stone-900 backdrop:bg-black/50 ${widths[size]}`}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        {children}
        <div ref={errorBox}>
          <ErrorMessage message={error} />
        </div>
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
