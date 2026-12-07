import type { IssueStatus } from "../useIssues";

/** Display names for each status. Status display is UI, so it lives here, not in the data layer. */
export const STATUS_LABELS: Record<IssueStatus, string> = {
  backlog: "Backlog",
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

/**
 * Order of status groups in the issue list, as in Linear: active work first,
 * then upcoming, then closed. Pickers keep workflow order (`issueStatuses`).
 */
export const STATUS_GROUP_ORDER: readonly IssueStatus[] = [
  "in_progress",
  "todo",
  "backlog",
  "done",
  "canceled",
];
