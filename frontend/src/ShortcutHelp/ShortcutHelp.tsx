import { useEffect, useRef, type KeyboardEvent } from "react";
import { SHORTCUT_GROUPS } from "../useKeyboardShortcuts";
import styles from "./ShortcutHelp.module.css";

interface ShortcutHelpProps {
  onClose: () => void;
}

/** The ? window: lists every shortcut (Linear's way of hinting them). */
export function ShortcutHelp({ onClose }: ShortcutHelpProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // Guard: StrictMode runs effects twice in dev.
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    // ? toggles the window closed again.
    if (event.key === "?") {
      event.preventDefault();
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="shortcut-help-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // Clicks on the backdrop target the <dialog> itself.
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <h2 id="shortcut-help-title" className={styles.heading}>
            Keyboard shortcuts
          </h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        {SHORTCUT_GROUPS.map((group) => (
          <section key={group.title} className={styles.group}>
            <h3 className={styles.groupTitle}>{group.title}</h3>
            <dl className={styles.list}>
              {group.shortcuts.map((shortcut) => (
                <div key={shortcut.description} className={styles.row}>
                  <dt className={styles.description}>{shortcut.description}</dt>
                  <dd className={styles.keys}>
                    {shortcut.keys.map((key) => (
                      <kbd key={key} className={styles.kbd}>
                        {key}
                      </kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </dialog>
  );
}
