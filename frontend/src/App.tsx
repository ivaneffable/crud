import { useRef, useState } from "react";
import styles from "./App.module.css";
import { IssueCreateForm } from "./IssueCreateForm";
import { IssueEditor } from "./IssueEditor";
import { IssueList } from "./IssueList";
import { ShortcutHelp } from "./ShortcutHelp";
import { Toasts } from "./Toasts";
import { useIssues } from "./useIssues";
import { useHighlight, useKeyboardShortcuts } from "./useKeyboardShortcuts";

function App() {
  const {
    issues,
    load,
    errors,
    createIssue,
    updateIssue,
    dismissError,
    pendingDeletes,
    deleteIssue,
    undoDelete,
    pauseDelete,
    resumeDelete,
  } = useIssues();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const createInputRef = useRef<HTMLInputElement>(null);
  const highlight = useHighlight(issues.map((issue) => issue.id));

  // Looked up from the live list, so the editor closes if a create rolls back.
  const editing = issues.find((issue) => issue.id === editingId) ?? null;

  function openIssue(id: string) {
    highlight.highlight(id);
    setEditingId(id);
  }

  // Dialogs (editor, ? window) handle their own keys, Esc included.
  useKeyboardShortcuts(
    {
      onNext: highlight.next,
      onPrevious: highlight.previous,
      onOpen: () => {
        if (highlight.highlightedId) setEditingId(highlight.highlightedId);
      },
      onCreate: () => createInputRef.current?.focus(),
      onDelete: () => {
        if (highlight.highlightedId) deleteIssue(highlight.highlightedId);
      },
      onHelp: () => setHelpOpen(true),
      onEscape: () => highlight.highlight(null),
    },
    editing === null && !helpOpen,
  );

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Issues</h1>
        {load.state === "ready" && <span className={styles.count}>{issues.length}</span>}
        <button
          type="button"
          className={styles.helpButton}
          onClick={() => setHelpOpen(true)}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
        >
          ?
        </button>
      </header>

      <main className={styles.main}>
        <IssueCreateForm onCreate={createIssue} inputRef={createInputRef} />

        {load.state === "loading" && <p className={styles.notice}>Loading issues…</p>}
        {load.state === "error" && (
          <p className={`${styles.notice} ${styles.error}`}>
            Couldn't load issues: {load.message}
          </p>
        )}
        {(load.state === "ready" || issues.length > 0) && (
          <IssueList
            issues={issues}
            highlightedId={highlight.highlightedId}
            onOpen={openIssue}
            onStatusChange={(id, status) => updateIssue(id, { status })}
            onDelete={deleteIssue}
          />
        )}
      </main>

      {editing && (
        <IssueEditor
          key={editing.id}
          issue={editing}
          onSave={(patch) => updateIssue(editing.id, patch)}
          onClose={() => setEditingId(null)}
          onDelete={() => {
            setEditingId(null);
            deleteIssue(editing.id);
          }}
        />
      )}

      {helpOpen && <ShortcutHelp onClose={() => setHelpOpen(false)} />}

      <Toasts
        errors={errors}
        onDismissError={dismissError}
        pendingDeletes={pendingDeletes}
        onUndo={undoDelete}
        onPause={pauseDelete}
        onResume={resumeDelete}
      />
    </div>
  );
}

export default App;
