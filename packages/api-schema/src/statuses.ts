// Zod-free on purpose: the frontend can import these without bundling zod
// (the package is marked "sideEffects": false).

/** Issue statuses in workflow order. Also the source of the Postgres enum. */
export const issueStatuses = [
  "backlog",
  "todo",
  "in_progress",
  "done",
  "canceled",
] as const;

export type IssueStatus = (typeof issueStatuses)[number];

export function isIssueStatus(value: unknown): value is IssueStatus {
  return (
    typeof value === "string" &&
    (issueStatuses as readonly string[]).includes(value)
  );
}
