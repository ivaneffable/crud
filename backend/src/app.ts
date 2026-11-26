import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from '@fastify/type-provider-zod'
import Fastify from 'fastify'
import { closeDb } from './db/index.js'
import { issuesRoutes } from './routes/issues.js'

export function buildApp() {
  const app = Fastify({ logger: true }).withTypeProvider<ZodTypeProvider>()

  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)

  // Close the Postgres pool when the server shuts down (no-op if never opened).
  app.addHook('onClose', async () => {
    await closeDb()
  })

  app.get('/api/health', async () => {
    return { status: 'ok' }
  })

  app.register(issuesRoutes, { prefix: '/api/issues' })

  return app
}
