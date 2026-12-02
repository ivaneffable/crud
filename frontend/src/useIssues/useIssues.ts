import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { issuesApi } from "./api";
import {
  issueKeys,
  restoreIssues,
  setIssues,
  sortIssues,
  toMessage,
} from "./cache";
import type {
  CreateIssueInput,
  Issue,
  IssuePatch,
  IssueView,
  MutationError,
  PendingDelete,
} from "./types";
import { useDeleteQueue } from "./useDeleteQueue";

export type LoadState =
  | { state: "loading" }
  | { state: "ready" }
  | { state: "error"; message: string };

export interface UseIssues {
  issues: IssueView[];
  load: LoadState;
  errors: MutationError[];
  /** Adds the issue locally right away and returns its client-generated id. */
  createIssue: (input: CreateIssueInput) => string;
  updateIssue: (id: string, patch: IssuePatch) => void;
  dismissError: (errorId: string) => void;
  /** Deletes still inside their undo window, oldest first. */
  pendingDeletes: PendingDelete[];
  /** Hides the issue now; the DELETE is sent when the undo window ends. */
  deleteIssue: (id: string) => void;
  undoDelete: (id: string) => void;
  /** Pause/resume an undo window (e.g. while its toast is hovered). */
  pauseDelete: (id: string) => void;
  resumeDelete: (id: string) => void;
}

function makeIssue(input: CreateIssueInput & { id: string }): Issue {
  const now = new Date().toISOString();
  return {
    id: input.id,
    title: input.title.trim(),
    description: input.description ?? "",
    status: input.status ?? "backlog",
    createdAt: now,
    updatedAt: now,
  };
}

export function useIssues(): UseIssues {
  const qc = useQueryClient();
  const [errors, setErrors] = useState<MutationError[]>([]);

  const pushError = useCallback((message: string) => {
    setErrors((prev) => [...prev, { id: crypto.randomUUID(), message }]);
  }, []);

  const dismissError = useCallback((errorId: string) => {
    setErrors((prev) => prev.filter((e) => e.id !== errorId));
  }, []);

  const deletes = useDeleteQueue(qc, pushError);

  const query = useQuery({
    queryKey: issueKeys.all,
    queryFn: ({ signal }) => issuesApi.list(signal),
  });

  const create = useMutation({
    mutationFn: issuesApi.create,
    onMutate: async (input) => {
      const issue = makeIssue(input);
      return setIssues(qc, issueKeys.all, (list) =>
        sortIssues([issue, ...list.filter((i) => i.id !== issue.id)]),
      );
    },
    onError: (err, _input, snapshot) => {
      restoreIssues(qc, issueKeys.all, snapshot);
      pushError(`Couldn't create issue: ${toMessage(err)}`);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: issueKeys.all });
    },
  });

  const update = useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: IssuePatch }) =>
      issuesApi.update(id, patch),
    onMutate: async ({ id, patch }) =>
      setIssues(qc, issueKeys.all, (list) =>
        list.map((issue) =>
          issue.id === id
            ? { ...issue, ...patch, updatedAt: new Date().toISOString() }
            : issue,
        ),
      ),
    onError: (err, _vars, snapshot) => {
      restoreIssues(qc, issueKeys.all, snapshot);
      pushError(`Couldn't update issue: ${toMessage(err)}`);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: issueKeys.all });
    },
  });

  const pendingIds = new Set<string>();
  if (create.isPending && create.variables) pendingIds.add(create.variables.id);
  if (update.isPending && update.variables) pendingIds.add(update.variables.id);

  // Issues being deleted are filtered out here rather than removed from the
  // cache, so a refetch during the undo window can't bring them back.
  const issues: IssueView[] = sortIssues(query.data ?? [])
    .filter((issue) => !deletes.hiddenIds.has(issue.id))
    .map((issue) => ({
      ...issue,
      pending: pendingIds.has(issue.id),
    }));

  const load: LoadState = query.isPending
    ? { state: "loading" }
    : query.isError
      ? { state: "error", message: toMessage(query.error) }
      : { state: "ready" };

  function createIssue(input: CreateIssueInput): string {
    const id = crypto.randomUUID();
    const { title, description, status } = makeIssue({ ...input, id });
    create.mutate({ id, title, description, status });
    return id;
  }

  function updateIssue(id: string, patch: IssuePatch): void {
    update.mutate({ id, patch });
  }

  function deleteIssue(id: string): void {
    const issue = query.data?.find((i) => i.id === id);
    if (issue) deletes.schedule(issue);
  }

  return {
    issues,
    load,
    errors,
    createIssue,
    updateIssue,
    dismissError,
    pendingDeletes: deletes.pendingDeletes,
    deleteIssue,
    undoDelete: deletes.undo,
    pauseDelete: deletes.pause,
    resumeDelete: deletes.resume,
  };
}
