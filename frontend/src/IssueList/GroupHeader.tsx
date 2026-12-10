import { ALT_KEY_LABEL } from "../common/keyboard";
import { StatusIcon } from "../common/StatusIcon";
import type { IssueStatus } from "../useIssues";
import type { IssueGroup } from "../useIssueGroups";
import styles from "./IssueList.module.css";

interface GroupHeaderProps {
  group: IssueGroup;
  onToggle: (status: IssueStatus) => void;
  onToggleAll: (status: IssueStatus) => void;
}

export function GroupHeader({
  group,
  onToggle,
  onToggleAll,
}: GroupHeaderProps) {
  const { status, label, issues, collapsed } = group;
  return (
    <h2 className={styles.groupHeader}>
      <button
        type="button"
        className={styles.groupToggle}
        aria-expanded={!collapsed}
        title={`${collapsed ? "Expand" : "Collapse"} group (${ALT_KEY_LABEL}+click for all groups)`}
        onClick={(event) => {
          if (event.altKey) onToggleAll(status);
          else onToggle(status);
        }}
      >
        <ChevronIcon />
        <StatusIcon status={status} />
        <span className={styles.groupLabel}>{label}</span>
        <span className={styles.groupCount}>{issues.length}</span>
      </button>
    </h2>
  );
}

function ChevronIcon() {
  return (
    <svg
      className={styles.chevron}
      width="10"
      height="10"
      viewBox="0 0 10 10"
      aria-hidden="true"
    >
      <path
        d="M2.5 3.75 5 6.25l2.5-2.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
