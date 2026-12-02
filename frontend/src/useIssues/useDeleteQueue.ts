import { useMutation, type QueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, issuesApi } from "./api";
import { issueKeys, setIssues, sortIssues, toMessage } from "./cache";
import type { DeletePhase, Issue, PendingDelete } from "./types";

/** How long a delete can be undone before the DELETE request is sent. */
export const UNDO_WINDOW_MS = 5000;

interface Entry extends PendingDelete {
  phase: DeletePhase;
}

interface Timer {
  issue: Issue;
  /** null while paused. */
  handle: ReturnType<typeof setTimeout> | null;
  remainingMs: number;
  startedAt: number;
}

export interface DeleteQueue {
  /** Waiting deletes, oldest first (one undo toast each). */
  pendingDeletes: PendingDelete[];
  /** Waiting or in-flight deletes; the hook hides these from the list. */
  hiddenIds: ReadonlySet<string>;
  schedule: (issue: Issue) => void;
  undo: (id: string) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
}

// Delayed-commit delete: hide the issue now, send the DELETE when the undo
// window ends. Undo just cancels the timer, so nothing reaches the server.
export function useDeleteQueue(
  qc: QueryClient,
  onError: (message: string) => void,
): DeleteQueue {
  const [entries, setEntries] = useState<Entry[]>([]);
  const timers = useRef(new Map<string, Timer>());

  const forget = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const remove = useMutation({
    mutationFn: async ({ issue, keepalive }: { issue: Issue; keepalive: boolean }) => {
      try {
        await issuesApi.remove(issue.id, { keepalive });
      } catch (err) {
        // Already gone (deleted elsewhere, or its create never landed): fine.
        if (err instanceof ApiError && err.status === 404) return;
        throw err;
      }
    },
    onMutate: async ({ issue }) => {
      await setIssues(qc, issueKeys.all, (list) => list.filter((i) => i.id !== issue.id));
    },
    onError: (err, { issue }) => {
      // Put this issue back without touching anything else that changed meanwhile.
      qc.setQueryData<Issue[]>(issueKeys.all, (list = []) =>
        sortIssues([issue, ...list.filter((i) => i.id !== issue.id)]),
      );
      onError(`Couldn't delete issue: ${toMessage(err)}`);
    },
    onSettled: (_data, _err, { issue }) => {
      forget(issue.id);
      void qc.invalidateQueries({ queryKey: issueKeys.all });
    },
  });
  const { mutate } = remove;

  const commit = useCallback(
    (id: string, keepalive: boolean) => {
      const timer = timers.current.get(id);
      if (!timer) return;
      if (timer.handle !== null) clearTimeout(timer.handle);
      timers.current.delete(id);
      setEntries((prev) =>
        prev.map((entry) => (entry.id === id ? { ...entry, phase: "committing" } : entry)),
      );
      mutate({ issue: timer.issue, keepalive });
    },
    [mutate],
  );

  const start = useCallback(
    (id: string, timer: Timer) => {
      timer.startedAt = Date.now();
      timer.handle = setTimeout(() => commit(id, false), timer.remainingMs);
    },
    [commit],
  );

  const schedule = useCallback(
    (issue: Issue) => {
      if (timers.current.has(issue.id)) return;
      const timer: Timer = { issue, handle: null, remainingMs: UNDO_WINDOW_MS, startedAt: 0 };
      timers.current.set(issue.id, timer);
      start(issue.id, timer);
      setEntries((prev) => [...prev, { id: issue.id, title: issue.title, phase: "waiting" }]);
    },
    [start],
  );

  const undo = (id: string) => {
    const timer = timers.current.get(id);
    if (!timer) return;
    if (timer.handle !== null) clearTimeout(timer.handle);
    timers.current.delete(id);
    forget(id);
  };

  const pause = (id: string) => {
    const timer = timers.current.get(id);
    if (!timer || timer.handle === null) return;
    clearTimeout(timer.handle);
    timer.handle = null;
    timer.remainingMs = Math.max(0, timer.remainingMs - (Date.now() - timer.startedAt));
  };

  const resume = (id: string) => {
    const timer = timers.current.get(id);
    if (!timer || timer.handle !== null) return;
    start(id, timer);
  };

  // Send every waiting delete now, with keepalive so it survives the page
  // closing. Runs when the tab is hidden or closed, and on unmount.
  const flush = useCallback(() => {
    for (const id of [...timers.current.keys()]) commit(id, true);
  }, [commit]);

  useEffect(() => {
    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") flush();
    }
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      flush();
    };
  }, [flush]);

  const pendingDeletes = useMemo(
    () =>
      entries
        .filter((entry) => entry.phase === "waiting")
        .map(({ id, title }) => ({ id, title })),
    [entries],
  );
  const hiddenIds = useMemo(() => new Set(entries.map((entry) => entry.id)), [entries]);

  return { pendingDeletes, hiddenIds, schedule, undo, pause, resume };
}
