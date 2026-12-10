import type { IssueStatus, IssueView } from "../useIssues";

/** One status section of the issue list (UI state derived from the issues, not data). */
export interface IssueGroup {
  status: IssueStatus;
  label: string;
  /** Issues with this status, in the incoming order (newest first). */
  issues: IssueView[];
  /** When true the header still shows (with its count) but the issues are hidden. */
  collapsed: boolean;
}

export interface UseIssueGroups {
  /** Non-empty groups in display order. */
  groups: IssueGroup[];
  /** Ids of issues in expanded groups, in display order (what J/K walk). */
  navigableIds: string[];
  /** Collapse or expand one group. */
  toggleGroup: (status: IssueStatus) => void;
  /** Alt/Option+click: collapse every group if the clicked one is expanded, else expand every group. */
  toggleAll: (status: IssueStatus) => void;
}
