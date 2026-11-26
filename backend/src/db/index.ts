import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { config } from '../config.js'
import * as schema from './schema.js'

function createDb(url: string) {
  const client = postgres(url)
  return drizzle({ client, schema })
}

export type Database = ReturnType<typeof createDb>

let db: Database | undefined

// Created lazily, so the server still starts when DATABASE_URL is not set
// and nothing uses the database yet. postgres.js only connects on the first query.
export function getDb(): Database {
  if (!db) {
    if (!config.databaseUrl) {
      throw new Error(
        'DATABASE_URL is not set. Copy .env.example to .env at the repo root and run `pnpm db:up`.',
      )
    }
    db = createDb(config.databaseUrl)
  }
  return db
}

export async function closeDb(): Promise<void> {
  if (!db) return
  const current = db
  db = undefined
  await current.$client.end({ timeout: 5 })
}

export { schema }
