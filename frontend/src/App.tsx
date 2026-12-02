import { useState } from "react";
import styles from "./App.module.css";
import { IssueCreateForm } from "./IssueCreateForm";
import { IssueEditor } from "./IssueEditor";
import { IssueList } from "./IssueList";
import { Toasts } from "./Toasts";
import { useIssues } from "./useIssues";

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

  // Looked up from the live list, so the editor closes if a create rolls back.
  const editing = issues.find((issue) => issue.id === editingId) ?? null;

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Issues</h1>
        {load.state === "ready" && <span className={styles.count}>{issues.length}</span>}
      </header>

      <main className={styles.main}>
        <IssueCreateForm onCreate={createIssue} />

        {load.state === "loading" && <p className={styles.notice}>Loading issues…</p>}
        {load.state === "error" && (
          <p className={`${styles.notice} ${styles.error}`}>
            Couldn't load issues: {load.message}
          </p>
        )}
        {(load.state === "ready" || issues.length > 0) && (
          <IssueList
            issues={issues}
            onOpen={setEditingId}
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
