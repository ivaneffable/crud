import type { IssueRecord, IssueStatus } from "@crud/api-schema";
import type {
  Issue as IssueRow,
  IssueStatus as IssueStatusColumn,
} from "../db/schema.js";

// The request/response schemas live in @crud/api-schema, shared with the
// frontend. This module re-exports them for the routes and binds them to the
// Drizzle table with compile-time checks.
export {
  createIssueSchema,
  issueIdParamsSchema,
  issueSchema,
  listIssuesQuerySchema,
  updateIssueSchema,
} from "@crud/api-schema";

// ---------------------------------------------------------------------------
// Drift checks: `tsc` fails if the table and the API schema disagree
// (added/removed column, changed type, renamed status).
// ---------------------------------------------------------------------------

type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type Expect<T extends true> = T;

/** A selected row must be exactly what the response schema serializes. */
export type IssueRowMatchesApiSchema = Expect<Same<IssueRow, IssueRecord>>;

/** The `issue_status` enum must hold exactly the shared statuses. */
export type IssueStatusMatchesApiSchema = Expect<
  Same<IssueStatusColumn, IssueStatus>
>;
