import { z } from "zod";
import { issueStatuses } from "./statuses.ts";

export const TITLE_MAX_LENGTH = 255;
export const DESCRIPTION_MAX_LENGTH = 50_000;
export const LIST_LIMIT_DEFAULT = 100;
export const LIST_LIMIT_MAX = 500;

export const issueStatusSchema = z.enum(issueStatuses);

// Codec (not transform): JSON carries ISO-8601 strings, handlers work with Date.
// Fastify's zod type provider encodes Date -> string when serializing responses
// (a one-way transform would break its safeEncode).
const isoDateTime = z.codec(z.iso.datetime(), z.date(), {
  decode: (value) => new Date(value),
  encode: (value) => value.toISOString(),
});

const title = z.string().trim().min(1).max(TITLE_MAX_LENGTH);
const description = z.string().max(DESCRIPTION_MAX_LENGTH);

/** Response shape of a single issue. */
export const issueSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  description: z.string(),
  status: issueStatusSchema,
  createdAt: isoDateTime,
  updatedAt: isoDateTime,
});

export const issueIdParamsSchema = z.object({
  id: z.uuid(),
});

export const listIssuesQuerySchema = z.object({
  status: issueStatusSchema.optional(),
  // Query params arrive as strings; coerce before range checks.
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(LIST_LIMIT_MAX)
    .default(LIST_LIMIT_DEFAULT),
  offset: z.coerce.number().int().min(0).default(0),
});

// Strict: unknown body fields are rejected with a 400.
export const createIssueSchema = z.strictObject({
  // Optional client-generated UUID (local-first); the server generates one otherwise.
  id: z.uuid().optional(),
  title,
  description: description.default(""),
  status: issueStatusSchema.default("backlog"),
});

export const updateIssueSchema = z
  .strictObject({
    title: title.optional(),
    description: description.optional(),
    status: issueStatusSchema.optional(),
  })
  // At least one known field (empty / unknown-only bodies must 400).
  .refine(
    (body) =>
      body.title !== undefined ||
      body.description !== undefined ||
      body.status !== undefined,
    { message: "At least one of title, description, or status is required" },
  );

/** An issue as sent over JSON: timestamps are ISO-8601 strings. */
export type Issue = z.input<typeof issueSchema>;

/** An issue as handlers return it before serialization: timestamps are Dates. */
export type IssueRecord = z.output<typeof issueSchema>;

export type IssueIdParams = z.output<typeof issueIdParamsSchema>;

/** Query string as sent by clients (all optional). */
export type ListIssuesQuery = z.input<typeof listIssuesQuerySchema>;

/** Create body as sent by clients (defaults not applied yet). */
export type CreateIssueBody = z.input<typeof createIssueSchema>;

/** Update body as sent by clients. */
export type UpdateIssueBody = z.input<typeof updateIssueSchema>;
