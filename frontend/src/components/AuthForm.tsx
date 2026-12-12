import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from './Button.tsx'
import { ErrorMessage } from './ErrorMessage.tsx'

interface AuthFormProps {
  title: string
  submitLabel: string
  notice?: string
  /** Receives the field values. Any error it throws is shown in the form. */
  onSubmit: (values: Record<string, string>) => Promise<void>
  children: ReactNode
  footer: ReactNode
}

/** The centred card shared by the login and register pages. */
export function AuthForm({
  title,
  submitLabel,
  notice,
  onSubmit,
  children,
  footer,
}: AuthFormProps) {
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setIsSubmitting(true)
    try {
      await onSubmit(values as Record<string, string>)
    } catch (error) {
      setError((error as Error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-stone-900 px-4 py-12 text-stone-900">
      <p className="mb-6 text-xl font-semibold text-white">Event Tickets</p>
      <div className="w-full max-w-sm rounded-xl border-t-4 border-brand bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {notice && (
          <p role="status" className="mt-4 rounded-md bg-stone-100 p-3 text-sm">
            {notice}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {children}
          <ErrorMessage message={error} />
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Please wait…' : submitLabel}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">{footer}</p>
      </div>
    </main>
  )
}
