/** What each list shortcut does; App decides (the hook only maps keys). */
export interface ShortcutHandlers {
  onNext: () => void;
  onPrevious: () => void;
  onOpen: () => void;
  onCreate: () => void;
  onDelete: () => void;
  /** S: open the status menu for the highlighted issue. */
  onChangeStatus: () => void;
  onHelp: () => void;
  onEscape: () => void;
}

/** One row in the ? window: keys are shown as separate badges. */
export interface Shortcut {
  keys: string[];
  description: string;
}

export interface ShortcutGroup {
  title: string;
  shortcuts: Shortcut[];
}

export interface Highlight {
  /** The highlighted issue, or null. Falls back to a neighbour if it disappears. */
  highlightedId: string | null;
  highlight: (id: string | null) => void;
  next: () => void;
  previous: () => void;
}
