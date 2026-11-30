import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { issuesApi } from "./api";
import {
  initialIssuesState,
  issuesReducer,
  selectIssues,
  type LoadState,
  type Mutation,
} from "./store";
import type {
  CreateIssueInput,
  Issue,
  IssuePatch,
  IssueView,
  MutationError,
} from "./types";

export interface UseIssues {
  issues: IssueView[];
  load: LoadState;
  errors: MutationError[];
  /** Adds the issue locally right away and returns its client-generated id. */
  createIssue: (input: CreateIssueInput) => string;
  updateIssue: (id: string, patch: IssuePatch) => void;
  dismissError: (errorId: string) => void;
}

function toMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

export function useIssues(): UseIssues {
  const [state, dispatch] = useReducer(issuesReducer, initialIssuesState);

  // One request chain per issue: requests for the same issue go out in order,
  // so an edit made while the create is in flight never hits a 404.
  const queues = useRef(new Map<string, Promise<void>>());

  useEffect(() => {
    const controller = new AbortController();
    issuesApi.list(controller.signal).then(
      (issues) => dispatch({ type: "loaded", issues }),
      (err: unknown) => {
        if (controller.signal.aborted) return;
        dispatch({ type: "loadFailed", message: toMessage(err) });
      },
    );
    return () => controller.abort();
  }, []);

  function run(
    issueId: string,
    mutation: Mutation,
    send: () => Promise<Issue>,
    failure: string,
  ) {
    dispatch({ type: "mutationStarted", mutation });

    const previous = queues.current.get(issueId) ?? Promise.resolve();
    const next = (async () => {
      await previous;
      try {
        const issue = await send();
        dispatch({ type: "mutationSucceeded", mutationId: mutation.id, issue });
      } catch (err: unknown) {
        dispatch({
          type: "mutationFailed",
          mutationId: mutation.id,
          message: `${failure}: ${toMessage(err)}`,
        });
      }
    })();

    queues.current.set(issueId, next);
    void next.finally(() => {
      if (queues.current.get(issueId) === next) queues.current.delete(issueId);
    });
  }

  function createIssue(input: CreateIssueInput): string {
    const now = new Date().toISOString();
    const issue: Issue = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description ?? "",
      status: input.status ?? "backlog",
      createdAt: now,
      updatedAt: now,
    };
    const { id, title, description, status } = issue;
    run(
      id,
      { id: crypto.randomUUID(), kind: "create", issue },
      () => issuesApi.create({ id, title, description, status }),
      "Couldn't create issue",
    );
    return id;
  }

  function updateIssue(issueId: string, patch: IssuePatch): void {
    run(
      issueId,
      { id: crypto.randomUUID(), kind: "update", issueId, patch },
      () => issuesApi.update(issueId, patch),
      "Couldn't update issue",
    );
  }

  // Stable for ErrorToasts' auto-dismiss effect deps.
  const dismissError = useCallback((errorId: string) => {
    dispatch({ type: "errorDismissed", errorId });
  }, []);

  const issues = useMemo(() => selectIssues(state), [state]);

  return {
    issues,
    load: state.load,
    errors: state.errors,
    createIssue,
    updateIssue,
    dismissError,
  };
}
