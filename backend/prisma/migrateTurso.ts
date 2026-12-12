import 'dotenv/config'
import { readdirSync, readFileSync } from 'node:fs'
import { createClient } from '@libsql/client'

// "prisma migrate" can't connect to Turso, so this applies the same migration
// files. It records each one, so it is safe to run on every deploy.

const url = process.env.TURSO_DATABASE_URL
if (!url) throw new Error('TURSO_DATABASE_URL is missing, see .env.example')

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
const folder = new URL('./migrations/', import.meta.url)

try {
  await client.execute(
    'CREATE TABLE IF NOT EXISTS "_applied_migrations" ("name" TEXT PRIMARY KEY)',
  )
  const { rows } = await client.execute('SELECT "name" FROM "_applied_migrations"')
  const applied = new Set(rows.map((row) => row.name))

  const names = readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()

  for (const name of names) {
    if (applied.has(name)) continue
    const sql = readFileSync(new URL(`${name}/migration.sql`, folder), 'utf8')
    // One transaction, so a failed migration leaves nothing half done.
    await client.executeMultiple(
      `BEGIN;\n${sql}\nINSERT INTO "_applied_migrations" VALUES ('${name}');\nCOMMIT;`,
    )
    console.log(`Applied ${name}`)
  }
  console.log('The Turso database is up to date.')
} finally {
  client.close()
}
