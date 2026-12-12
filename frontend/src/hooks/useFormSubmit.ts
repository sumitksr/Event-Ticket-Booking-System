import { useState, type FormEvent } from 'react'

/** The text typed into each named field of a form. */
export type FormValues = Record<string, string>

/**
 * Runs a form's submit: collects the field values, blocks a second click
 * while waiting, and keeps the message of any error onSubmit throws.
 */
export function useFormSubmit(onSubmit: (values: FormValues) => Promise<void>) {
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  return { error, isSubmitting, handleSubmit }
}
