import type {
  CreateIssueBody,
  Issue,
  IssueStatus,
  UpdateIssueBody,
} from "@crud/api-schema";

// API shapes come from @crud/api-schema (shared with the backend). Only
// type-level and zod-free imports here, so zod stays out of the bundle.
export type { Issue, IssueStatus };
export { isIssueStatus, issueStatuses } from "@crud/api-schema";

/** What the UI supplies to create an issue; the hook adds the client-generated id. */
export type CreateIssueInput = Omit<CreateIssueBody, "id">;

/** Create body as the frontend sends it: always with a client-generated UUID. */
export type NewIssue = CreateIssueBody & { id: string };

export type IssuePatch = UpdateIssueBody;

// ---------------------------------------------------------------------------
// Frontend-only types
// ---------------------------------------------------------------------------

export const STATUS_LABELS: Record<IssueStatus, string> = {
  backlog: "Backlog",
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export interface IssueView extends Issue {
  /** True while the latest in-flight create/update targets this issue. */
  pending: boolean;
}

/** An issue hidden locally while its undo window runs (shown as an undo toast). */
export interface PendingDelete {
  id: string;
  title: string;
}

/** `waiting`: undo window running. `committing`: DELETE in flight. */
export type DeletePhase = "waiting" | "committing";

export interface MutationError {
  id: string;
  message: string;
}
