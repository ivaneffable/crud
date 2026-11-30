import { useRef, useState } from "react";
import type { CreateIssueInput, IssueStatus } from "../useIssues";
import styles from "./IssueCreateForm.module.css";
import { StatusSelect } from "../common/StatusSelect";

interface IssueCreateFormProps {
  onCreate: (input: CreateIssueInput) => void;
}

export function IssueCreateForm({ onCreate }: IssueCreateFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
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
      <button className={styles.button} type="submit">
        Create
      </button>
    </form>
  );
}
