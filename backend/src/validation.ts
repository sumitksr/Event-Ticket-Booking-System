import type { z } from 'zod'
import { HttpError } from './errors.js'

/** Returns the validated body, or throws a 400 describing the first problem. */
export function parseBody<Schema extends z.ZodType>(
  schema: Schema,
  body: unknown,
): z.infer<Schema> {
  // Express leaves the body undefined when a request doesn't send one.
  const result = schema.safeParse(body ?? {})
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? 'Invalid request')
  }
  return result.data
}
