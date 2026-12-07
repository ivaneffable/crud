import { isIssueStatus, issueStatuses, type IssueStatus } from "../useIssues";
import { StatusIcon } from "./StatusIcon";
import { STATUS_LABELS } from "./statuses";
import styles from "./StatusSelect.module.css";

interface StatusSelectProps {
  value: IssueStatus;
  onChange: (status: IssueStatus) => void;
  name?: string;
  label?: string;
}

export function StatusSelect({ value, onChange, name, label = "Status" }: StatusSelectProps) {
  return (
    <span className={styles.wrapper}>
      <StatusIcon status={value} className={styles.icon} />
      <select
        className={styles.select}
        name={name}
        value={value}
        aria-label={label}
        onChange={(event) => {
          if (isIssueStatus(event.target.value)) onChange(event.target.value);
        }}
      >
        {issueStatuses.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>
    </span>
  );
}
