import { useEffect, useState } from "react";

export interface HealthResponse {
  status: "ok";
}

export type BackendHealth =
  | { state: "loading" }
  | { state: "ok"; data: HealthResponse }
  | { state: "error"; message: string };

export function useBackendHealth(): BackendHealth {
  const [health, setHealth] = useState<BackendHealth>({ state: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function check(): Promise<void> {
      try {
        const res = await fetch("/api/health", { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} ${res.statusText}`);
        }
        const data = (await res.json()) as HealthResponse;
        setHealth({ state: "ok", data });
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err instanceof Error ? err.message : String(err);
        setHealth({ state: "error", message });
      }
    }

    void check();
    return () => controller.abort();
  }, []);

  return health;
}
