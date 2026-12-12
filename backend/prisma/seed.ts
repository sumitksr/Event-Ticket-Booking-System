import 'dotenv/config'
import { prisma } from '../src/database.js'
import { seedDatabase } from '../src/seed.js'

try {
  await seedDatabase({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  })
  console.log('Added the admin account and sample events.')
} finally {
  await prisma.$disconnect()
}
