import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import { HttpError } from '../errors.js'

/** Allows only logged-in users and stores who they are in res.locals.user. */
export const requireAuth: RequestHandler = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ')

  try {
    if (scheme !== 'Bearer' || !token) throw new Error('No bearer token')
    const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload
    res.locals.user = { id: Number(payload.sub), role: payload.role }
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
