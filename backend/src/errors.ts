import type { ErrorRequestHandler } from 'express'

/** An expected failure whose message is safe to show to the client. */
export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Sends every error as { error: message } and hides unexpected ones. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)

  // Express's own errors, such as malformed JSON, also carry a 4xx status.
  if (error instanceof Error && 'status' in error) {
    const status = Number(error.status)
    if (status >= 400 && status < 500) {
      res.status(status).json({ error: error.message })
      return
    }
  }

  console.error(error)
  res.status(500).json({ error: 'Something went wrong' })
}
