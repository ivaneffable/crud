import { useEffect, useRef } from "react";
import type { IssueStatus } from "../useIssues";
import type { IssueGroup } from "../useIssueGroups";
import { GroupHeader } from "./GroupHeader";
import styles from "./IssueList.module.css";
import { IssueRow } from "./IssueRow";

interface IssueListProps {
  /** Non-empty status groups in display order. */
  groups: IssueGroup[];
  /** Keyboard highlight (J/K); scrolled into view when it changes or moves group. */
  highlightedId: string | null;
  onOpen: (id: string) => void;
  onStatusChange: (id: string, status: IssueStatus) => void;
  onDelete: (id: string) => void;
  onToggleGroup: (status: IssueStatus) => void;
  onToggleAllGroups: (status: IssueStatus) => void;
}

export function IssueList({
  groups,
  highlightedId,
  onOpen,
  onStatusChange,
  onDelete,
  onToggleGroup,
  onToggleAllGroups,
}: IssueListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  // A status change keeps the same id but moves the row to another group,
  // so the status is part of what "the highlight moved" means.
  const highlightedStatus =
    groups.find((group) => group.issues.some((issue) => issue.id === highlightedId))?.status ??
    null;

  useEffect(() => {
    if (highlightedId === null) return;
    listRef.current
      ?.querySelector<HTMLElement>("[data-highlighted]")
      ?.scrollIntoView({ block: "nearest" });
  }, [highlightedId, highlightedStatus]);

  if (groups.length === 0) {
    return <p className={styles.empty}>No issues yet. Create the first one above.</p>;
  }

  return (
    <div ref={listRef} className={styles.list}>
      {groups.map((group) => (
        <section
          key={group.status}
          className={styles.group}
          data-collapsed={group.collapsed || undefined}
          aria-label={group.label}
        >
          <GroupHeader group={group} onToggle={onToggleGroup} onToggleAll={onToggleAllGroups} />
          {!group.collapsed && (
            <ul className={styles.rows}>
              {group.issues.map((issue) => (
                <IssueRow
                  key={issue.id}
                  issue={issue}
                  highlighted={issue.id === highlightedId}
                  onOpen={onOpen}
                  onStatusChange={onStatusChange}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
