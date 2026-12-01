import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod'
import { and, desc, eq, type SQL } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '../db/index.js'
import { issues } from '../db/schema.js'
import {
  createIssueSchema,
  issueIdParamsSchema,
  issueSchema,
  listIssuesQuerySchema,
  updateIssueSchema,
} from '../schemas/issues.js'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Errors with a statusCode are rendered by Fastify's default error handler as
// { statusCode, error, message }, the same shape as validation errors.
function httpError(statusCode: number, message: string): Error {
  return Object.assign(new Error(message), { statusCode })
}

const notFound = (id: string) => httpError(404, `Issue ${id} not found`)

// Drizzle wraps driver errors (DrizzleQueryError), so check the cause as well.
function isUniqueViolation(err: unknown): boolean {
  const e = err as { code?: string; cause?: { code?: string } }
  return e.code === '23505' || e.cause?.code === '23505'
}

// ---------------------------------------------------------------------------
// Routes (registered under /api/issues)
// ---------------------------------------------------------------------------

export const issuesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      schema: {
        querystring: listIssuesQuerySchema,
        response: { 200: z.array(issueSchema) },
      },
    },
    async (request) => {
      const { status, limit, offset } = request.query
      const filters: SQL[] = []
      if (status) filters.push(eq(issues.status, status))

      return getDb()
        .select()
        .from(issues)
        .where(and(...filters))
        .orderBy(desc(issues.updatedAt), desc(issues.id))
        .limit(limit)
        .offset(offset)
    },
  )

  app.get(
    '/:id',
    { schema: { params: issueIdParamsSchema, response: { 200: issueSchema } } },
    async (request) => {
      const { id } = request.params
      const [issue] = await getDb().select().from(issues).where(eq(issues.id, id))
      if (!issue) throw notFound(id)
      return issue
    },
  )

  app.post(
    '/',
    { schema: { body: createIssueSchema, response: { 201: issueSchema } } },
    async (request, reply) => {
      const { id, title, description, status } = request.body
      try {
        const [issue] = await getDb()
          .insert(issues)
          .values({ id, title, description, status })
          .returning()
        return reply.code(201).send(issue)
      } catch (err) {
        if (isUniqueViolation(err)) {
          throw httpError(409, `Issue ${id} already exists`)
        }
        throw err
      }
    },
  )

  app.patch(
    '/:id',
    {
      schema: {
        params: issueIdParamsSchema,
        body: updateIssueSchema,
        response: { 200: issueSchema },
      },
    },
    async (request) => {
      const { id } = request.params
      const { title, description, status } = request.body
      const [issue] = await getDb()
        .update(issues)
        .set({ title, description, status })
        .where(eq(issues.id, id))
        .returning()
      if (!issue) throw notFound(id)
      return issue
    },
  )

  app.delete(
    '/:id',
    { schema: { params: issueIdParamsSchema, response: { 204: z.null() } } },
    async (request, reply) => {
      const { id } = request.params
      const deleted = await getDb()
        .delete(issues)
        .where(eq(issues.id, id))
        .returning({ id: issues.id })
      if (deleted.length === 0) throw notFound(id)
      return reply.code(204).send(null)
    },
  )
}
