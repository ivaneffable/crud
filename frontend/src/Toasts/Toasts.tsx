import { useEffect, type CSSProperties } from "react";
import { UNDO_WINDOW_MS, type MutationError, type PendingDelete } from "../useIssues";
import styles from "./Toasts.module.css";

const ERROR_DISMISS_MS = 6000;
const MAX_UNDO_TOASTS = 3;
const UNDO_KEY_LABEL = /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘Z" : "Ctrl+Z";

interface ToastsProps {
  errors: MutationError[];
  onDismissError: (errorId: string) => void;
  pendingDeletes: PendingDelete[];
  onUndo: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
}

export function Toasts({
  errors,
  onDismissError,
  pendingDeletes,
  onUndo,
  onPause,
  onResume,
}: ToastsProps) {
  // Newest last; older ones keep counting down but aren't shown.
  const undoToasts = pendingDeletes.slice(-MAX_UNDO_TOASTS);
  const latestId = pendingDeletes.at(-1)?.id;

  useUndoShortcut(latestId, onUndo);

  if (errors.length === 0 && undoToasts.length === 0) return null;

  return (
    <div className={styles.stack}>
      {errors.length > 0 && (
        <div className={styles.group} role="alert">
          {errors.map((error) => (
            <ErrorToast key={error.id} error={error} onDismiss={onDismissError} />
          ))}
        </div>
      )}
      {undoToasts.length > 0 && (
        <div className={styles.group} role="status">
          {undoToasts.map((pending) => (
            <UndoToast
              key={pending.id}
              pending={pending}
              onUndo={onUndo}
              onPause={onPause}
              onResume={onResume}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** ⌘Z / Ctrl+Z undoes the latest delete, but never while typing in a field. */
function useUndoShortcut(latestId: string | undefined, onUndo: (id: string) => void) {
  useEffect(() => {
    if (!latestId) return;
    const id = latestId;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "z" || event.shiftKey || event.altKey) return;
      if (!(event.metaKey || event.ctrlKey)) return;
      if (isTextField(event.target)) return;
      event.preventDefault();
      onUndo(id);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [latestId, onUndo]);
}

function isTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

interface ErrorToastProps {
  error: MutationError;
  onDismiss: (errorId: string) => void;
}

function ErrorToast({ error, onDismiss }: ErrorToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(error.id), ERROR_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [error.id, onDismiss]);

  return (
    <div className={`${styles.toast} ${styles.error}`}>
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

interface UndoToastProps {
  pending: PendingDelete;
  onUndo: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
}

// The countdown bar is a CSS animation paused with :hover / :focus-within;
// the real timer (in useIssues) is paused alongside via onPause/onResume.
function UndoToast({ pending, onUndo, onPause, onResume }: UndoToastProps) {
  const { id, title } = pending;

  return (
    <div
      className={`${styles.toast} ${styles.undo}`}
      style={{ "--undo-duration": `${UNDO_WINDOW_MS}ms` } as CSSProperties}
      onMouseEnter={() => onPause(id)}
      onMouseLeave={() => onResume(id)}
      onFocus={() => onPause(id)}
      onBlur={() => onResume(id)}
    >
      <span className={styles.message}>
        Deleted <span className={styles.title}>“{title}”</span>
      </span>
      <button type="button" className={styles.action} onClick={() => onUndo(id)}>
        Undo <kbd className={styles.kbd}>{UNDO_KEY_LABEL}</kbd>
      </button>
      <span className={styles.countdown} aria-hidden="true" />
    </div>
  );
}
