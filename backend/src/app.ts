import Fastify, { type FastifyInstance } from 'fastify'
import { closeDb } from './db/index.js'

export function buildApp(): FastifyInstance {
  const app = Fastify({ logger: true })

  // Close the Postgres pool when the server shuts down (no-op if never opened).
  app.addHook('onClose', async () => {
    await closeDb()
  })

  app.get('/api/health', async () => {
    return { status: 'ok' }
  })

  return app
}
