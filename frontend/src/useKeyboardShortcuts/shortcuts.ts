import { BACKSPACE_KEY_LABEL, MOD_KEY_LABEL } from "../common/keyboard";
import type { ShortcutGroup } from "./types";

/** Every shortcut, as listed in the ? window. Keep in sync with useKeyboardShortcuts. */
export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: "Navigation",
    shortcuts: [
      { keys: ["J"], description: "Move down" },
      { keys: ["K"], description: "Move up" },
      { keys: ["Enter"], description: "Open highlighted issue" },
      { keys: ["Esc"], description: "Close window / clear highlight" },
    ],
  },
  {
    title: "Issues",
    shortcuts: [
      { keys: ["C"], description: "Create issue" },
      { keys: ["S"], description: "Change status" },
      { keys: [MOD_KEY_LABEL, BACKSPACE_KEY_LABEL], description: "Delete highlighted issue" },
      { keys: [MOD_KEY_LABEL, "Z"], description: "Undo delete" },
      { keys: [MOD_KEY_LABEL, "Enter"], description: "Save (in the editor)" },
    ],
  },
  {
    title: "General",
    shortcuts: [{ keys: ["?"], description: "Show keyboard shortcuts" }],
  },
];
