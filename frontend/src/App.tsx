import { useRef, useState } from "react";
import styles from "./App.module.css";
import { IssueCreateForm } from "./IssueCreateForm";
import { IssueEditor } from "./IssueEditor";
import { IssueList } from "./IssueList";
import { ShortcutHelp } from "./ShortcutHelp";
import { StatusMenu } from "./StatusMenu";
import { Toasts } from "./Toasts";
import { useIssueGroups } from "./useIssueGroups";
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
  const [statusMenuId, setStatusMenuId] = useState<string | null>(null);
  const createInputRef = useRef<HTMLInputElement>(null);
  const { groups, navigableIds, toggleGroup, toggleAll } = useIssueGroups(issues);
  // J/K walk the issues in display order, skipping collapsed groups.
  const highlight = useHighlight(navigableIds);

  // Looked up from the live list, so the editor closes if a create rolls back.
  const editing = issues.find((issue) => issue.id === editingId) ?? null;
  // Same for the status menu: it closes if its issue goes away (e.g. deleted).
  const statusMenuIssue = issues.find((issue) => issue.id === statusMenuId) ?? null;

  function openIssue(id: string) {
    highlight.highlight(id);
    setEditingId(id);
  }

  // Dialogs (editor, ? window, status menu) handle their own keys, Esc included.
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
      onChangeStatus: () => {
        if (highlight.highlightedId) setStatusMenuId(highlight.highlightedId);
      },
      onHelp: () => setHelpOpen(true),
      onEscape: () => highlight.highlight(null),
    },
    editing === null && !helpOpen && statusMenuIssue === null,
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
            groups={groups}
            highlightedId={highlight.highlightedId}
            onOpen={openIssue}
            onStatusChange={(id, status) => updateIssue(id, { status })}
            onDelete={deleteIssue}
            onToggleGroup={toggleGroup}
            onToggleAllGroups={toggleAll}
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

      {statusMenuIssue && (
        <StatusMenu
          key={statusMenuIssue.id}
          issueId={statusMenuIssue.id}
          status={statusMenuIssue.status}
          onSelect={(status) => updateIssue(statusMenuIssue.id, { status })}
          onClose={() => setStatusMenuId(null)}
        />
      )}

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
