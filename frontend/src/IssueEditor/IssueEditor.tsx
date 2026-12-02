import { useEffect, useRef, type KeyboardEvent } from "react";
import type { IssuePatch, IssueView } from "../useIssues";
import styles from "./IssueEditor.module.css";

interface IssueEditorProps {
  issue: IssueView;
  onSave: (patch: IssuePatch) => void;
  onClose: () => void;
  onDelete: () => void;
}

export function IssueEditor({ issue, onSave, onClose, onDelete }: IssueEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // Guard: StrictMode runs effects twice in dev. Unmounting removes the
    // dialog from the DOM, which also ends the modal state.
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Uncontrolled fields: the draft starts from the issue when the editor opens
  // and isn't overwritten by server reconciliation while you type.
  function handleAction(formData: FormData) {
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "");
    if (!title) return;

    const patch: IssuePatch = {};
    if (title !== issue.title) patch.title = title;
    if (description !== issue.description) patch.description = description;
    if (Object.keys(patch).length > 0) onSave(patch);
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      event.currentTarget.requestSubmit();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Edit issue"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Clicks on the backdrop target the <dialog> itself.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className={styles.form} action={handleAction} onKeyDown={handleKeyDown}>
        <input
          className={styles.title}
          name="title"
          defaultValue={issue.title}
          aria-label="Title"
          placeholder="Issue title"
          autoComplete="off"
          maxLength={255}
          required
          autoFocus
        />
        <textarea
          className={styles.description}
          name="description"
          defaultValue={issue.description}
          aria-label="Description"
          placeholder="Add description…"
          maxLength={50_000}
          rows={8}
        />
        <footer className={styles.footer}>
          <button type="button" className={styles.danger} onClick={onDelete}>
            Delete
          </button>
          <span className={styles.hint}>⌘ Enter to save · Esc to cancel</span>
          <button type="button" className={styles.secondary} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={styles.primary}>
            Save
          </button>
        </footer>
      </form>
    </dialog>
  );
}
