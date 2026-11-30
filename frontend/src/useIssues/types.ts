// Mirrors the backend's issue schema (backend/src/schemas/issues.ts).
// Kept as a plain copy for now; a shared package can replace it later.

export const ISSUE_STATUSES = [
  "backlog",
  "todo",
  "in_progress",
  "done",
  "canceled",
] as const;

export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const STATUS_LABELS: Record<IssueStatus, string> = {
  backlog: "Backlog",
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export function isIssueStatus(value: unknown): value is IssueStatus {
  return (
    typeof value === "string" &&
    (ISSUE_STATUSES as readonly string[]).includes(value)
  );
}

export interface Issue {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  /** ISO-8601 */
  createdAt: string;
  /** ISO-8601 */
  updatedAt: string;
}

/** What the UI supplies to create an issue; the hook adds the client-generated id. */
export interface CreateIssueInput {
  title: string;
  description?: string;
  status?: IssueStatus;
}

export interface NewIssue extends CreateIssueInput {
  /** Client-generated UUID, so the optimistic row and the server row share an id. */
  id: string;
}

export type IssuePatch = Partial<Pick<Issue, "title" | "description" | "status">>;

export interface IssueView extends Issue {
  /** True while a local change to this issue is waiting for the server. */
  pending: boolean;
}

export interface MutationError {
  id: string;
  message: string;
}
