import { useState } from "react";
import { STATUS_GROUP_ORDER } from "../common/statuses";
import { isIssueStatus, type IssueStatus, type IssueView } from "../useIssues";
import { groupIssues, navigableIdsOf } from "./groupIssues";
import type { UseIssueGroups } from "./types";

const STORAGE_KEY = "crud.issueGroups.collapsed";

/** Groups issues by status and tracks which groups are collapsed (remembered per browser). */
export function useIssueGroups(issues: readonly IssueView[]): UseIssueGroups {
  const [collapsed, setCollapsed] = useState<ReadonlySet<IssueStatus>>(readCollapsed);

  const groups = groupIssues(issues, collapsed);

  function update(next: ReadonlySet<IssueStatus>) {
    setCollapsed(next);
    writeCollapsed(next);
  }

  function toggleGroup(status: IssueStatus) {
    const next = new Set(collapsed);
    if (next.has(status)) next.delete(status);
    else next.add(status);
    update(next);
  }

  function toggleAll(status: IssueStatus) {
    update(collapsed.has(status) ? new Set() : new Set(STATUS_GROUP_ORDER));
  }

  return { groups, navigableIds: navigableIdsOf(groups), toggleGroup, toggleAll };
}

// Missing, corrupted or blocked storage falls back to all groups expanded.
function readCollapsed(): ReadonlySet<IssueStatus> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((value): value is IssueStatus => isIssueStatus(value)));
  } catch {
    return new Set();
  }
}

function writeCollapsed(collapsed: ReadonlySet<IssueStatus>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...collapsed]));
  } catch {
    // Storage full or blocked: keep the in-memory state only.
  }
}
