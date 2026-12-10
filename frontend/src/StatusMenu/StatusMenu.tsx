import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { isTextField } from "../common/keyboard";
import { StatusIcon } from "../common/StatusIcon";
import { STATUS_LABELS } from "../common/statuses";
import { issueStatuses, type IssueStatus } from "../useIssues";
import styles from "./StatusMenu.module.css";

interface StatusMenuProps {
  /** Issue whose row the menu is anchored to (matched by `data-issue-id`). */
  issueId: string;
  status: IssueStatus;
  /** Called with the picked status; the menu closes itself afterwards via onClose. */
  onSelect: (status: IssueStatus) => void;
  onClose: () => void;
}

const GAP = 4;

/**
 * Linear-style status picker (S): J/K or arrows + Enter, 1–5 to pick
 * directly, Esc or a click outside to close. Statuses in workflow order.
 */
export function StatusMenu({ issueId, status, onSelect, onClose }: StatusMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(() => issueStatuses.indexOf(status));

  // Anchor below the row (above it if there's no room), and follow scrolling.
  useLayoutEffect(() => {
    function place() {
      const menu = menuRef.current;
      const row = document.querySelector(`[data-issue-id="${issueId}"]`);
      if (!menu || !row) return;
      const rect = row.getBoundingClientRect();
      const height = menu.offsetHeight;
      const below = rect.bottom + GAP + height <= window.innerHeight;
      menu.style.top = `${below ? rect.bottom + GAP : Math.max(GAP, rect.top - GAP - height)}px`;
      menu.style.left = `${rect.left + 4}px`;
    }
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [issueId]);

  // Take focus while open; give it back on close (never to a text field).
  useEffect(() => {
    const previous = document.activeElement;
    menuRef.current?.focus();
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected && !isTextField(previous)) {
        previous.focus();
      } else if (document.activeElement instanceof HTMLElement) {
        // Previous target is gone or a text field — blur so focus doesn't stick on the
        // menu as it unmounts (or land on body with no clear keyboard target).
        document.activeElement.blur();
      }
    };
  }, []);

  // A click anywhere outside closes without changes. Effect event: always the
  // latest onClose without re-subscribing.
  const handlePointerDown = useEffectEvent((event: PointerEvent) => {
    if (!menuRef.current?.contains(event.target as Node)) onClose();
  });
  useEffect(() => {
    function listener(event: PointerEvent) {
      handlePointerDown(event);
    }
    document.addEventListener("pointerdown", listener, true);
    return () => document.removeEventListener("pointerdown", listener, true);
  }, []);

  function pick(next: IssueStatus) {
    if (next !== status) onSelect(next);
    onClose();
  }

  function move(delta: number) {
    setActiveIndex((index) => (index + delta + issueStatuses.length) % issueStatuses.length);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key.toLowerCase();
    const number = Number.parseInt(key, 10);

    if (key === "escape" || key === "tab") {
      event.preventDefault();
      onClose();
    } else if (key === "j" || key === "arrowdown") {
      event.preventDefault();
      move(1);
    } else if (key === "k" || key === "arrowup") {
      event.preventDefault();
      move(-1);
    } else if (key === "enter") {
      event.preventDefault();
      const active = issueStatuses[activeIndex];
      if (active) pick(active);
    } else if (number >= 1 && number <= issueStatuses.length) {
      event.preventDefault();
      const chosen = issueStatuses[number - 1];
      if (chosen) pick(chosen);
    }
  }

  return (
    <div
      ref={menuRef}
      className={styles.menu}
      role="listbox"
      aria-label="Change status"
      aria-activedescendant={`status-option-${issueStatuses[activeIndex]}`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {issueStatuses.map((option, index) => (
        <div
          key={option}
          id={`status-option-${option}`}
          className={styles.option}
          role="option"
          aria-selected={index === activeIndex}
          data-current={option === status || undefined}
          onPointerMove={() => setActiveIndex(index)}
          onClick={() => pick(option)}
        >
          <StatusIcon status={option} />
          <span className={styles.label}>{STATUS_LABELS[option]}</span>
          {option === status && (
            <span className={styles.check} aria-label="Current status">
              ✓
            </span>
          )}
          <kbd className={styles.key}>{index + 1}</kbd>
        </div>
      ))}
    </div>
  );
}
