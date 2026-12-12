import { z } from 'zod'

const environmentSchema = z.object({
  PORT: z.coerce.number().int().default(3000),
  JWT_SECRET: z
    .string('JWT_SECRET is missing, see .env.example')
    .min(32, 'JWT_SECRET must be at least 32 characters, see .env.example'),
})

// Parsing on import stops the app from starting with a missing or weak secret.
const environment = environmentSchema.parse(process.env)

export const config = {
  port: environment.PORT,
  jwtSecret: environment.JWT_SECRET,
}
