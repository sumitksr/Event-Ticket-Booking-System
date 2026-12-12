import { useState, type FormEvent, type ReactNode } from 'react'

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
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12 text-gray-900">
      <p className="mb-6 font-semibold">Event Tickets</p>
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {notice && (
          <p role="status" className="mt-4 rounded-md bg-gray-100 p-3 text-sm">
            {notice}
          </p>
        )}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {children}
          {error && (
            <p
              role="alert"
              className="border-l-4 border-black bg-gray-100 p-3 text-sm font-medium"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-black px-4 py-2 font-medium text-white hover:bg-gray-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:bg-gray-500"
          >
            {isSubmitting ? 'Please wait…' : submitLabel}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">{footer}</p>
      </div>
    </main>
  )
}
