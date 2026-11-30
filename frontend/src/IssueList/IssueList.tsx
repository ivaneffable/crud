import { StatusSelect } from "../common/StatusSelect";
import type { IssueStatus, IssueView } from "../useIssues";
import styles from "./IssueList.module.css";

interface IssueListProps {
  issues: IssueView[];
  onOpen: (id: string) => void;
  onStatusChange: (id: string, status: IssueStatus) => void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

export function IssueList({ issues, onOpen, onStatusChange }: IssueListProps) {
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
          <time className={styles.date} dateTime={issue.createdAt}>
            {dateFormat.format(new Date(issue.createdAt))}
          </time>
        </li>
      ))}
    </ul>
  );
}
