import type { Issue, IssuePatch, NewIssue } from "./types";

const BASE_URL = "/api/issues";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// Fastify errors look like { statusCode, error, message }.
async function readErrorMessage(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { message?: unknown };
    if (typeof body.message === "string" && body.message) return body.message;
  } catch {
    // Not JSON; fall through to the status line.
  }
  return `HTTP ${res.status} ${res.statusText}`.trim();
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers:
      init.body === undefined ? init.headers : { "Content-Type": "application/json" },
  });
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res));
  }
  // 204 No Content (DELETE) has no body to parse.
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const issuesApi = {
  list(signal?: AbortSignal): Promise<Issue[]> {
    return request<Issue[]>("", { signal });
  },

  create(input: NewIssue): Promise<Issue> {
    return request<Issue>("", { method: "POST", body: JSON.stringify(input) });
  },

  update(id: string, patch: IssuePatch): Promise<Issue> {
    return request<Issue>(`/${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  /**
   * `keepalive` lets the request finish after the page unloads (used to flush
   * pending deletes when the tab closes).
   */
  async remove(id: string, options: { keepalive?: boolean } = {}): Promise<void> {
    await request<void>(`/${id}`, { method: "DELETE", keepalive: options.keepalive });
  },
};
