import { z } from 'zod'
import { HttpError } from './errors.js'

const MAX_ID = 2_147_483_647 // The largest id the database can hold.

/** An id from the URL, which arrives as text. */
export const idSchema = z.coerce
  .number('Id must be a number')
  .int('Id must be a whole number')
  .min(1, 'Id must be at least 1')
  .max(MAX_ID, 'Id is too large')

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
