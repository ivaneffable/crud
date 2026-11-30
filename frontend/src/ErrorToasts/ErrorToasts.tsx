import { useEffect } from "react";
import type { MutationError } from "../useIssues";
import styles from "./ErrorToasts.module.css";

const AUTO_DISMISS_MS = 6000;

interface ErrorToastsProps {
  errors: MutationError[];
  onDismiss: (errorId: string) => void;
}

export function ErrorToasts({ errors, onDismiss }: ErrorToastsProps) {
  if (errors.length === 0) return null;

  return (
    <div className={styles.stack} role="alert">
      {errors.map((error) => (
        <Toast key={error.id} error={error} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

interface ToastProps {
  error: MutationError;
  onDismiss: (errorId: string) => void;
}

function Toast({ error, onDismiss }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(error.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [error.id, onDismiss]);

  return (
    <div className={styles.toast}>
      <span className={styles.message}>{error.message}</span>
      <button
        type="button"
        className={styles.close}
        onClick={() => onDismiss(error.id)}
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}
