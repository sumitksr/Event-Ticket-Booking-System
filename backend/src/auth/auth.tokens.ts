import jwt from 'jsonwebtoken'
import type { User } from '../../generated/prisma/client.js'
import { config } from '../config.js'

const ALGORITHM = 'HS256'
const TOKEN_LIFETIME = '1d'

/** What a token says about the logged-in user. */
export type AuthUser = Pick<User, 'id' | 'role'>

export function createToken({ id, role }: AuthUser) {
  return jwt.sign({ role }, config.jwtSecret, {
    algorithm: ALGORITHM,
    subject: String(id),
    expiresIn: TOKEN_LIFETIME,
  })
}

/** Throws if the token was tampered with, has expired or isn't ours. */
export function readToken(token: string): AuthUser {
  const payload = jwt.verify(token, config.jwtSecret, {
    algorithms: [ALGORITHM],
  }) as jwt.JwtPayload
  return { id: Number(payload.sub), role: payload.role }
}
