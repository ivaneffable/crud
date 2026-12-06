import { useState } from "react";
import type { Highlight } from "./types";

interface HighlightState {
  id: string;
  /** Last known position, used to pick a neighbour when the issue disappears. */
  index: number;
}

/** Keyboard highlight over an ordered list of ids (UI state, not data). */
export function useHighlight(ids: string[]): Highlight {
  const [state, setState] = useState<HighlightState | null>(null);
  const highlightedId = resolve(state, ids);
  const currentIndex = highlightedId === null ? -1 : ids.indexOf(highlightedId);

  function at(index: number) {
    const id = ids[index];
    setState(id === undefined ? null : { id, index });
  }

  function highlight(id: string | null) {
    if (id === null) {
      setState(null);
      return;
    }
    const index = ids.indexOf(id);
    setState(index === -1 ? null : { id, index });
  }

  function next() {
    if (ids.length === 0) return;
    at(currentIndex === -1 ? 0 : Math.min(currentIndex + 1, ids.length - 1));
  }

  function previous() {
    if (ids.length === 0) return;
    at(currentIndex === -1 ? ids.length - 1 : Math.max(currentIndex - 1, 0));
  }

  return { highlightedId, highlight, next, previous };
}

// If the highlighted issue is gone (e.g. deleted), highlight whatever now sits
// at its position, like Linear does. Undo brings the original highlight back.
function resolve(state: HighlightState | null, ids: string[]): string | null {
  if (state === null || ids.length === 0) return null;
  if (ids.includes(state.id)) return state.id;
  return ids[Math.min(state.index, ids.length - 1)] ?? null;
}
