import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { issuesApi } from "./api";
import type {
  CreateIssueInput,
  Issue,
  IssuePatch,
  IssueView,
  MutationError,
} from "./types";

export const issueKeys = {
  all: ["issues"] as const,
};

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
}

type IssuesSnapshot = { previous: Issue[] };

/** Cancel in-flight fetches, snapshot the list, apply an update, return the snapshot for rollback. */
async function setIssues(
  qc: QueryClient,
  queryKey: readonly unknown[],
  update: (list: Issue[]) => Issue[],
): Promise<IssuesSnapshot> {
  await qc.cancelQueries({ queryKey });
  const previous = qc.getQueryData<Issue[]>(queryKey) ?? [];
  qc.setQueryData<Issue[]>(queryKey, update(previous));
  return { previous };
}

function restoreIssues(
  qc: QueryClient,
  queryKey: readonly unknown[],
  snapshot: IssuesSnapshot | undefined,
): void {
  if (snapshot) qc.setQueryData<Issue[]>(queryKey, snapshot.previous);
}

function sortIssues(issues: Issue[]): Issue[] {
  return [...issues].sort(
    (a, b) =>
      Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id),
  );
}

function toMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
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

  const issues: IssueView[] = sortIssues(query.data ?? []).map((issue) => ({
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

  return {
    issues,
    load,
    errors,
    createIssue,
    updateIssue,
    dismissError,
  };
}
