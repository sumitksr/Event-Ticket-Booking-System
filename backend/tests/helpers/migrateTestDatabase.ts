import { execSync } from 'node:child_process'

/** Brings the test database up to date once, before any test runs. */
export default function migrateTestDatabase() {
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'pipe',
  })
}
