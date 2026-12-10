// Platform-aware keyboard helpers shared by shortcuts, tooltips and toasts.

export const IS_MAC = /Mac|iPhone|iPad/.test(navigator.userAgent);

/** ⌘ on Mac, Ctrl elsewhere. */
export const MOD_KEY_LABEL = IS_MAC ? "⌘" : "Ctrl";
/** ⌥ on Mac, Alt elsewhere. */
export const ALT_KEY_LABEL = IS_MAC ? "⌥" : "Alt";
export const BACKSPACE_KEY_LABEL = IS_MAC ? "⌫" : "Backspace";

/** "⌘⌫" on Mac, "Ctrl+Backspace" elsewhere (for tooltips and plain text). */
export function formatShortcut(keys: string[]): string {
  return keys.join(IS_MAC ? "" : "+");
}

/** Cmd on Mac, Ctrl elsewhere. */
export function isModKey(event: KeyboardEvent): boolean {
  return IS_MAC ? event.metaKey : event.ctrlKey;
}

/** True while the user is typing: shortcuts must leave these keys alone. */
export function isTextField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement
  );
}

/** Elements where Enter already does something (click, submit, open a select). */
export function isInteractive(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.closest("button, a[href], input, select, textarea, [contenteditable]") !== null;
}
