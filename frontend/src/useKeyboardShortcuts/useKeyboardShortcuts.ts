import { useEffect, useEffectEvent } from "react";
import { isInteractive, isModKey, isTextField } from "../common/keyboard";
import type { ShortcutHandlers } from "./types";

/**
 * Linear-style list shortcuts on window keydown. Disabled while a dialog
 * (editor, ? window) is open; those handle their own keys, including Esc.
 */
export function useKeyboardShortcuts(handlers: ShortcutHandlers, enabled: boolean): void {
  // Effect event: always sees the latest handlers without re-subscribing.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!enabled || event.defaultPrevented || event.isComposing) return;
    const { key, target } = event;
    const inField = isTextField(target);

    if (key === "Escape") {
      // Esc leaves the create input, so the letter shortcuts work again.
      if (inField) {
        if (target instanceof HTMLElement) target.blur();
        return;
      }
      handlers.onEscape();
      return;
    }

    // Typing: in a field every key (and ⌘⌫ = delete to line start) is the field's.
    if (inField) return;

    if (key === "Backspace" && isModKey(event) && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      handlers.onDelete();
      return;
    }

    // Leave every other modifier combo to the browser / OS.
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    // "?" is Shift+/ on most layouts, so check it before rejecting Shift.
    if (key === "?") {
      event.preventDefault();
      handlers.onHelp();
      return;
    }
    if (event.shiftKey) return;

    if (key === "Enter") {
      // A focused button/link already handles Enter natively.
      if (event.repeat || isInteractive(target)) return;
      event.preventDefault();
      handlers.onOpen();
      return;
    }

    switch (key.toLowerCase()) {
      case "j":
        event.preventDefault();
        // Leave buttons (e.g. group headers) so their focus ring doesn't
        // compete with the row highlight, and Enter opens the issue again.
        if (target instanceof HTMLElement) target.blur();
        handlers.onNext();
        break;
      case "k":
        event.preventDefault();
        if (target instanceof HTMLElement) target.blur();
        handlers.onPrevious();
        break;
      case "c":
        if (event.repeat) return;
        // preventDefault: otherwise the "c" lands in the input we just focused.
        event.preventDefault();
        handlers.onCreate();
        break;
      case "s":
        if (event.repeat) return;
        event.preventDefault();
        handlers.onChangeStatus();
        break;
    }
  });

  useEffect(() => {
    function listener(event: KeyboardEvent) {
      handleKeyDown(event);
    }
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
