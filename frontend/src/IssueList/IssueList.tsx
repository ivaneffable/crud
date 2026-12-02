import { StatusSelect } from "../common/StatusSelect";
import type { IssueStatus, IssueView } from "../useIssues";
import styles from "./IssueList.module.css";

interface IssueListProps {
  issues: IssueView[];
  onOpen: (id: string) => void;
  onStatusChange: (id: string, status: IssueStatus) => void;
  onDelete: (id: string) => void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

export function IssueList({ issues, onOpen, onStatusChange, onDelete }: IssueListProps) {
  if (issues.length === 0) {
    return <p className={styles.empty}>No issues yet. Create the first one above.</p>;
  }

  return (
    <ul className={styles.list}>
      {issues.map((issue) => (
        <li key={issue.id} className={styles.row} data-pending={issue.pending || undefined}>
          <StatusSelect
            value={issue.status}
            onChange={(status) => onStatusChange(issue.id, status)}
          />
          <button
            type="button"
            className={styles.title}
            onClick={() => onOpen(issue.id)}
            title="Edit issue"
          >
            {issue.title}
          </button>
          {issue.pending && (
            <span className={styles.pendingDot} role="status" aria-label="Saving" />
          )}
          <button
            type="button"
            className={styles.delete}
            onClick={() => onDelete(issue.id)}
            aria-label={`Delete issue “${issue.title}”`}
            title="Delete issue"
          >
            <TrashIcon />
          </button>
          <time className={styles.date} dateTime={issue.createdAt}>
            {dateFormat.format(new Date(issue.createdAt))}
          </time>
        </li>
      ))}
    </ul>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 4h11M6.5 4V2.75c0-.41.34-.75.75-.75h1.5c.41 0 .75.34.75.75V4M4 4l.6 9.1c.04.5.46.9.97.9h4.86c.51 0 .93-.4.97-.9L12 4"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
