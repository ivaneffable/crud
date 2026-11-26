// Runtime configuration read from environment variables.
// In dev, the root .env is loaded by Node's --env-file-if-exists flag (see package.json).

export interface Config {
  port: number
  host: string
  databaseUrl: string | undefined
}

function parsePort(value: string | undefined, fallback: number): number {
  if (value === undefined || value === '') return fallback
  const port = Number(value)
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid PORT: ${value}`)
  }
  return port
}

export const config: Config = {
  port: parsePort(process.env.PORT, 3000),
  host: process.env.HOST || 'localhost',
  // Optional at startup; src/db throws a clear error when the DB is first used without it.
  databaseUrl: process.env.DATABASE_URL || undefined,
}
