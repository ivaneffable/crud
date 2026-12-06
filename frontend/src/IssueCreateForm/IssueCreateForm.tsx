import { useState, type RefObject } from "react";
import { StatusSelect } from "../common/StatusSelect";
import type { CreateIssueInput, IssueStatus } from "../useIssues";
import styles from "./IssueCreateForm.module.css";

interface IssueCreateFormProps {
  onCreate: (input: CreateIssueInput) => void;
  /** Owned by App so the C shortcut can focus the title input. */
  inputRef: RefObject<HTMLInputElement | null>;
}

export function IssueCreateForm({ onCreate, inputRef }: IssueCreateFormProps) {
  const [status, setStatus] = useState<IssueStatus>("backlog");

  // React 19 form action: the form resets itself after the action runs.
  function handleAction(formData: FormData) {
    const title = String(formData.get("title") ?? "").trim();
    if (!title) return;
    onCreate({ title, status });
    inputRef.current?.focus();
  }

  return (
    <form className={styles.form} action={handleAction}>
      <StatusSelect value={status} onChange={setStatus} label="New issue status" />
      <input
        ref={inputRef}
        className={styles.input}
        name="title"
        placeholder="New issue title…"
        aria-label="New issue title"
        autoComplete="off"
        maxLength={255}
        required
        autoFocus
      />
      {/* Hidden while the input is focused (see CSS). */}
      <span className={styles.shortcutHint} title="Press C to create an issue" aria-hidden="true">
        <kbd className={styles.kbd}>C</kbd>
      </span>
      <button className={styles.button} type="submit" title="Create issue (Enter)">
        Create
      </button>
    </form>
  );
}
