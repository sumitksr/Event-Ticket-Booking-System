import type { RequestHandler } from 'express'
import { HttpError } from '../errors.js'
import { readToken } from './auth.tokens.js'

/** Allows only logged-in users and stores who they are in res.locals.user. */
export const requireAuth: RequestHandler = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ')

  try {
    if (scheme !== 'Bearer' || !token) throw new Error('No bearer token')
    res.locals.user = readToken(token)
  } catch {
    throw new HttpError(401, 'Please log in to continue')
  }
  next()
}

/** Allows only admins. Must run after requireAuth. */
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (res.locals.user?.role !== 'ADMIN') {
    throw new HttpError(403, 'Admin access is required')
  }
  next()
}
