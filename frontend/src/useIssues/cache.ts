import type { QueryClient } from "@tanstack/react-query";
import type { Issue } from "./types";

export const issueKeys = {
  all: ["issues"] as const,
};

export type IssuesSnapshot = { previous: Issue[] };

/** Cancel in-flight fetches, snapshot the list, apply an update, return the snapshot for rollback. */
export async function setIssues(
  qc: QueryClient,
  queryKey: readonly unknown[],
  update: (list: Issue[]) => Issue[],
): Promise<IssuesSnapshot> {
  await qc.cancelQueries({ queryKey });
  const previous = qc.getQueryData<Issue[]>(queryKey) ?? [];
  qc.setQueryData<Issue[]>(queryKey, update(previous));
  return { previous };
}

export function restoreIssues(
  qc: QueryClient,
  queryKey: readonly unknown[],
  snapshot: IssuesSnapshot | undefined,
): void {
  if (snapshot) qc.setQueryData<Issue[]>(queryKey, snapshot.previous);
}

export function sortIssues(issues: Issue[]): Issue[] {
  return [...issues].sort(
    (a, b) =>
      Date.parse(b.createdAt) - Date.parse(a.createdAt) || b.id.localeCompare(a.id),
  );
}

export function toMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}
