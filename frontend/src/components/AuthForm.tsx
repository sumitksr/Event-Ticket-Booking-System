import type { ReactNode } from 'react'
import { useFormSubmit, type FormValues } from '../hooks/useFormSubmit.ts'
import { Button } from './Button.tsx'
import { ErrorMessage } from './ErrorMessage.tsx'
import { Logo } from './Logo.tsx'
import { Notice } from './Notice.tsx'
import { TearLine } from './TearLine.tsx'

interface AuthFormProps {
  title: string
  subtitle: string
  submitLabel: string
  notice?: string
  /** Receives the field values. Any error it throws is shown in the form. */
  onSubmit: (values: FormValues) => Promise<void>
  children: ReactNode
  footer: ReactNode
}

/** The ticket-shaped card shared by the login and register pages. */
export function AuthForm({
  title,
  subtitle,
  submitLabel,
  notice,
  onSubmit,
  children,
  footer,
}: AuthFormProps) {
  const { error, isSubmitting, handleSubmit } = useFormSubmit(onSubmit)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-page px-4 py-12 text-stone-900">
      <Logo />
      <div className="w-full max-w-sm overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
        <div className="px-6 pt-6 pb-4 sm:px-8 sm:pt-8">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-stone-600">{subtitle}</p>
          {notice && (
            <div className="mt-4">
              <Notice>{notice}</Notice>
            </div>
          )}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {children}
            <ErrorMessage message={error} />
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Please wait…' : submitLabel}
            </Button>
          </form>
        </div>
        <TearLine />
        <p className="px-6 pt-3 pb-6 text-center text-sm text-stone-600">
          {footer}
        </p>
      </div>
    </main>
  )
}
