import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'

/** Brings the test database up to date once, before any test runs. */
export default function migrateTestDatabase() {
  const run = (command: string) =>
    execSync(command, {
      env: { ...process.env, DATABASE_URL: 'file:./test.db' },
      stdio: 'pipe',
    })

  // A fresh copy of the project doesn't have the Prisma client yet.
  if (!existsSync('generated/prisma/client.ts')) run('npx prisma generate')
  run('npx prisma migrate deploy')
}
