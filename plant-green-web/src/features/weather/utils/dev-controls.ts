import { DEFAULT_SCENARIO, type ScenarioName, scenarios } from "../fixtures/scenarios";

export type ForcedState = "loading" | "error" | "empty" | "forbidden" | null;

export interface DevControls {
  scenario: ScenarioName;
  forcedState: ForcedState;
  latencyMs: number;
}

const FORCED_STATES: ForcedState[] = ["loading", "error", "empty", "forbidden"];

/**
 * Reads ?weatherScenario=&weatherState=&weatherLatencyMs= from the URL.
 * Only wired up in DEV builds (see mock.provider.ts) — never shipped to
 * production, and never a substitute for the shared Zod fixtures test.
 */
export function readDevControls(): DevControls {
  if (typeof window === "undefined") {
    return { scenario: DEFAULT_SCENARIO, forcedState: null, latencyMs: 0 };
  }

  const params = new URLSearchParams(window.location.search);

  const scenarioParam = params.get("weatherScenario");
  const scenario: ScenarioName =
    scenarioParam && scenarioParam in scenarios ? (scenarioParam as ScenarioName) : DEFAULT_SCENARIO;

  const stateParam = params.get("weatherState");
  const forcedState: ForcedState = FORCED_STATES.includes(stateParam as ForcedState)
    ? (stateParam as ForcedState)
    : null;

  const latencyParam = Number(params.get("weatherLatencyMs"));
  const latencyMs = Number.isFinite(latencyParam) && latencyParam > 0 ? latencyParam : 0;

  return { scenario, forcedState, latencyMs };
}

export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}
