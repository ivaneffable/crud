import type { Issue, IssuePatch, IssueView, MutationError } from "./types";

// Optimistic store, framework-free so a sync layer can replace it later.
//
// `confirmed` is the last state the server told us about. `pending` is a queue
// of local mutations not yet acknowledged. What the UI shows is `confirmed`
// with `pending` applied on top, so rolling back a failed mutation is just
// dropping it from the queue; other in-flight edits stay intact.

export type Mutation =
  | { id: string; kind: "create"; issue: Issue }
  | { id: string; kind: "update"; issueId: string; patch: IssuePatch };

export type LoadState =
  | { state: "loading" }
  | { state: "ready" }
  | { state: "error"; message: string };

export interface IssuesState {
  load: LoadState;
  confirmed: Record<string, Issue>;
  pending: Mutation[];
  errors: MutationError[];
}

export type IssuesAction =
  | { type: "loaded"; issues: Issue[] }
  | { type: "loadFailed"; message: string }
  | { type: "mutationStarted"; mutation: Mutation }
  | { type: "mutationSucceeded"; mutationId: string; issue: Issue }
  | { type: "mutationFailed"; mutationId: string; message: string }
  | { type: "errorDismissed"; errorId: string };

export const initialIssuesState: IssuesState = {
  load: { state: "loading" },
  confirmed: {},
  pending: [],
  errors: [],
};

// Newer server versions win, so out-of-order responses can't regress an issue.
function upsert(confirmed: Record<string, Issue>, issue: Issue): Record<string, Issue> {
  const existing = confirmed[issue.id];
  if (existing && Date.parse(existing.updatedAt) > Date.parse(issue.updatedAt)) {
    return confirmed;
  }
  return { ...confirmed, [issue.id]: issue };
}

export function issuesReducer(state: IssuesState, action: IssuesAction): IssuesState {
  switch (action.type) {
    case "loaded":
      return {
        ...state,
        load: { state: "ready" },
        confirmed: action.issues.reduce(upsert, state.confirmed),
      };

    case "loadFailed":
      return { ...state, load: { state: "error", message: action.message } };

    case "mutationStarted":
      return { ...state, pending: [...state.pending, action.mutation] };

    case "mutationSucceeded":
      return {
        ...state,
        confirmed: upsert(state.confirmed, action.issue),
        pending: state.pending.filter((m) => m.id !== action.mutationId),
      };

    case "mutationFailed":
      return {
        ...state,
        pending: state.pending.filter((m) => m.id !== action.mutationId),
        errors: [...state.errors, { id: action.mutationId, message: action.message }],
      };

    case "errorDismissed":
      return {
        ...state,
        errors: state.errors.filter((e) => e.id !== action.errorId),
      };
  }
}

/** Confirmed state with pending mutations applied, newest first. */
export function selectIssues(state: IssuesState): IssueView[] {
  const byId = new Map<string, IssueView>();
  for (const issue of Object.values(state.confirmed)) {
    byId.set(issue.id, { ...issue, pending: false });
  }
  for (const mutation of state.pending) {
    if (mutation.kind === "create") {
      byId.set(mutation.issue.id, { ...mutation.issue, pending: true });
      continue;
    }
    const current = byId.get(mutation.issueId);
    if (!current) continue;
    byId.set(mutation.issueId, { ...current, ...mutation.patch, pending: true });
  }
  // Sorted by creation (not update) time so rows don't jump while editing.
  return [...byId.values()].sort(
    (a, b) =>
      Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id),
  );
}
