import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { z } from "zod";
import { issues, issueStatus } from "../db/schema.js";

const TITLE_MAX = 255;
const DESCRIPTION_MAX = 50_000;
const LIMIT_DEFAULT = 100;
const LIMIT_MAX = 500;

// Codec (not transform): handlers return Date; serializer encodes to ISO-8601.
// Unidirectional transforms break @fastify/type-provider-zod's safeEncode.
const isoDateTime = z.codec(z.iso.datetime(), z.date(), {
  decode: (value) => new Date(value),
  encode: (value) => value.toISOString(),
});

/** Response shape: Drizzle dates encoded as ISO-8601 strings. */
export const issueSchema = createSelectSchema(issues, {
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});

export const idParamsSchema = z.object({
  id: z.uuid(),
});

export const listQuerySchema = z.object({
  status: createSelectSchema(issueStatus).optional(),
  // Query params arrive as strings; coerce before range checks.
  limit: z.coerce.number().int().min(1).max(LIMIT_MAX).default(LIMIT_DEFAULT),
  offset: z.coerce.number().int().min(0).default(0),
});

export const createBodySchema = createInsertSchema(issues, {
  title: (schema) => schema.trim().min(1).max(TITLE_MAX),
  description: (schema) => schema.max(DESCRIPTION_MAX),
})
  .pick({
    id: true,
    title: true,
    description: true,
    status: true,
  })
  .strict();

export const updateBodySchema = createUpdateSchema(issues, {
  title: (schema) => schema.trim().min(1).max(TITLE_MAX),
  description: (schema) => schema.max(DESCRIPTION_MAX),
})
  .pick({
    title: true,
    description: true,
    status: true,
  })
  .strict()
  // At least one known field (empty / unknown-only bodies must 400).
  .refine(
    (body) =>
      body.title !== undefined ||
      body.description !== undefined ||
      body.status !== undefined,
    { message: "At least one of title, description, or status is required" },
  );
