import type { z } from 'zod'
import { HttpError } from './errors.js'

/** Returns the validated input, or throws a 400 describing the first problem. */
export function parseInput<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
): z.infer<Schema> {
  // Express leaves the body undefined when a request doesn't send one.
  const result = schema.safeParse(input ?? {})
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? 'Invalid request')
  }
  return result.data
}
