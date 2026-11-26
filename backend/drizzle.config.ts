import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'drizzle-kit'

// drizzle-kit does not load .env files by itself. Load the repo-root .env with
// Node's built-in loader (no dotenv dependency). Scripts run from backend/.
const envFile = resolve(process.cwd(), '../.env')
if (existsSync(envFile)) {
  process.loadEnvFile(envFile)
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    // Only needed by commands that talk to the DB (migrate, studio, push).
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
})
