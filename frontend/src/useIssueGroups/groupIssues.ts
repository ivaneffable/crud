import { STATUS_GROUP_ORDER, STATUS_LABELS } from "../common/statuses";
import type { IssueStatus, IssueView } from "../useIssues";
import type { IssueGroup } from "./types";

/**
 * Splits issues into status groups in `STATUS_GROUP_ORDER`, dropping empty
 * groups. Keeps the incoming order inside each group, so issues already
 * sorted newest first stay that way.
 */
export function groupIssues(
  issues: readonly IssueView[],
  collapsed: ReadonlySet<IssueStatus> = new Set(),
): IssueGroup[] {
  const byStatus = new Map<IssueStatus, IssueView[]>();
  for (const issue of issues) {
    const list = byStatus.get(issue.status);
    if (list) list.push(issue);
    else byStatus.set(issue.status, [issue]);
  }

  const groups: IssueGroup[] = [];
  for (const status of STATUS_GROUP_ORDER) {
    const list = byStatus.get(status);
    if (!list) continue;
    groups.push({
      status,
      label: STATUS_LABELS[status],
      issues: list,
      collapsed: collapsed.has(status),
    });
  }
  return groups;
}

/** Ids of issues in expanded groups, in display order. */
export function navigableIdsOf(groups: readonly IssueGroup[]): string[] {
  return groups.flatMap((group) => (group.collapsed ? [] : group.issues.map((issue) => issue.id)));
}
