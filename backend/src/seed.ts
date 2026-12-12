import bcrypt from 'bcryptjs'
import { registerSchema } from './auth/auth.schemas.js'
import { HASH_ROUNDS } from './auth/auth.service.js'
import { prisma } from './database.js'
import { parseInput } from './validation.js'

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000)

const sampleEvents = () => [
  {
    code: 'JAZZ-01',
    name: 'Jazz Under the Stars',
    venue: 'City Hall Gardens',
    category: 'concert',
    startsAt: daysFromNow(7),
    priceCents: 2500,
    seatsAvailable: 120,
    description: 'An open-air evening of live jazz.',
  },
  {
    code: 'CODE-01',
    name: 'Clean Code Summit',
    venue: 'City Convention Centre',
    category: 'conference',
    startsAt: daysFromNow(30),
    priceCents: 9900,
    seatsAvailable: 300,
    description: 'Talks and workshops on writing readable, well-tested code.',
  },
  {
    code: 'FINAL-01',
    name: 'Football Cup Final',
    venue: 'National Stadium',
    category: 'sports',
    startsAt: daysFromNow(14),
    priceCents: 4500,
    seatsAvailable: 0,
    description: 'The last match of the season. Sold out.',
  },
  {
    code: 'PLAY-01',
    name: 'A Midsummer Night’s Dream',
    venue: 'Old Town Theatre',
    category: 'theatre',
    startsAt: daysFromNow(21),
    priceCents: 3200,
    seatsAvailable: 3,
    description: 'Shakespeare’s comedy. Only a few seats left.',
  },
  {
    code: 'MEET-01',
    name: 'Community Tech Meetup',
    venue: 'Riverside Library',
    category: 'conference',
    startsAt: daysFromNow(3),
    priceCents: 0,
    seatsAvailable: 40,
    description: 'Free short talks and time to meet other developers.',
  },
]

/** Creates an admin and sample events. Safe to run more than once. */
export async function seedDatabase(admin: { email?: string; password?: string }) {
  const { name, email, password } = parseInput(registerSchema, {
    name: 'Admin',
    ...admin,
  })
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS)

  await prisma.user.upsert({
    where: { email },
    create: { name, email, passwordHash, role: 'ADMIN' },
    update: { passwordHash, role: 'ADMIN' },
  })

  for (const event of sampleEvents()) {
    // An empty update keeps any changes made since the first run.
    await prisma.event.upsert({
      where: { code: event.code },
      create: event,
      update: {},
    })
  }
}
