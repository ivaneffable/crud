import type { IssueStatus } from "../useIssues";
import styles from "./StatusIcon.module.css";

interface StatusIconProps {
  status: IssueStatus;
  className?: string;
}

/** Linear-style status dot: outline for open, half-filled for in progress, filled for closed. */
export function StatusIcon({ status, className }: StatusIconProps) {
  const classes = className ? `${styles.icon} ${className}` : styles.icon;
  return <span className={classes} data-status={status} aria-hidden="true" />;
}
