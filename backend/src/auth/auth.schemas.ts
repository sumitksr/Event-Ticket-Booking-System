import { z } from 'zod'

// Emails are lowercased so that letter case never creates a second account.
const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Email is invalid'))

export const registerSchema = z.object({
  name: z.string('Name is required').trim().min(1, 'Name is required'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters'),
})

export const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
