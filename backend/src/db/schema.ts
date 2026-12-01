import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'
import { issueStatuses } from '@crud/api-schema'

// Values come from the shared API schema, so DB and API can't disagree.
export const issueStatus = pgEnum('issue_status', issueStatuses)

export const issues = pgTable(
  'issues',
  {
    // UUIDs so clients can create ids offline (local-first sync later).
    // The DB default only applies when no id is sent; explicit ids are accepted.
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    // Empty string instead of NULL: one way to say "no description".
    description: text('description').notNull().default(''),
    status: issueStatus('status').notNull().default('backlog'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    // $onUpdate only runs for updates made through Drizzle, not raw SQL.
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Filtering by status (board columns, "my open issues").
    index('issues_status_idx').on(table.status),
    // "Recently updated" ordering and "changed since <t>" sync queries.
    index('issues_updated_at_idx').on(table.updatedAt),
  ],
)

export type Issue = typeof issues.$inferSelect
export type NewIssue = typeof issues.$inferInsert
export type IssueStatus = (typeof issueStatus.enumValues)[number]
