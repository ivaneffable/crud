import { ISSUE_STATUSES, STATUS_LABELS, isIssueStatus, type IssueStatus } from "../useIssues";
import styles from "./StatusSelect.module.css";

interface StatusSelectProps {
  value: IssueStatus;
  onChange: (status: IssueStatus) => void;
  name?: string;
  label?: string;
}

export function StatusSelect({ value, onChange, name, label = "Status" }: StatusSelectProps) {
  return (
    <span className={styles.wrapper} data-status={value}>
      <select
        className={styles.select}
        name={name}
        value={value}
        aria-label={label}
        onChange={(event) => {
          if (isIssueStatus(event.target.value)) onChange(event.target.value);
        }}
      >
        {ISSUE_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>
    </span>
  );
}
