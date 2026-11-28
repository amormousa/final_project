import type { WeatherProvider, RequestOpts } from "../weather.api";
import {
  weatherOverview,
  hourlyForecast,
  dailyForecast,
  weatherRisk,
  weatherAlert,
  alertPage,
  recommendation,
  weatherHistory,
  type Granularity,
  type AlertQuery,
  type AlertPage,
  type WeatherAlert,
} from "../../types/weather.schemas";
import { WeatherApiError } from "../../types/common.schemas";
import { getScenario } from "../../fixtures/scenarios";
import { readDevControls, delay } from "../../utils/dev-controls";
import { z } from "zod";

// ---------------------------------------------------------------------------
// In-memory alert store — NOT localStorage. Seeded from the active
// scenario on first read, then mutated by updateAlert() for the rest of
// the session so ack/resolve has somewhere real to land.
// ---------------------------------------------------------------------------

let seededForFarm: string | null = null;
let alertStore: WeatherAlert[] = [];

function ensureAlertStoreSeeded(farmId: string, now: Date) {
  const { scenario } = readDevControls();
  if (seededForFarm === farmId) return;
  const s = getScenario(scenario);
  alertStore = s.alerts(now, farmId);
  seededForFarm = farmId;
}

// ---------------------------------------------------------------------------
// Forced-state + latency simulation (dev only)
// ---------------------------------------------------------------------------

function throwForForcedState(opts?: RequestOpts): void {
  const { forcedState } = readDevControls();
  if (forcedState === "error") {
    throw new WeatherApiError({ code: "weather_unavailable", message: "Simulated provider error." });
  }
  if (forcedState === "forbidden") {
    throw new WeatherApiError({ code: "forbidden", message: "Simulated 403." });
  }
  // "empty" and "loading" are handled per-call below, since "empty" means
  // different things for different endpoints (e.g. no risks vs. no history).
  void opts;
}

async function withDevSimulation<T>(opts: RequestOpts | undefined, compute: () => T): Promise<T> {
  const { latencyMs, forcedState } = readDevControls();
  await delay(forcedState === "loading" ? Math.max(latencyMs, 60_000) : latencyMs, opts?.signal);
  throwForForcedState(opts);
  return compute();
}

function parseOrThrow<T>(schema: z.ZodType<T, z.ZodTypeDef, unknown>, data: unknown, context: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    // A fixture that fails its own schema is a bug in the fixture, not a
    // normal runtime error — surface it loudly during development.
    console.error(`[mock weather provider] ${context} failed schema validation`, result.error.format());
    throw new WeatherApiError({ code: "invalid_mock_fixture", message: `${context} failed schema validation` });
  }
  return result.data;
}

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export const mockProvider: WeatherProvider = {
  async getOverview(farmId, opts) {
    return withDevSimulation(opts, () => {
      const { scenario, forcedState } = readDevControls();
      if (forcedState === "empty") {
        throw new WeatherApiError({ code: "weather_unavailable", message: "No weather data for this farm yet." });
      }
      const s = getScenario(scenario);
      const now = new Date();
      return parseOrThrow(weatherOverview, s.overview(now, farmId), "getOverview");
    });
  },

  async getHourlyForecast(_farmId, opts) {
    return withDevSimulation(opts, () => {
      const { scenario } = readDevControls();
      const s = getScenario(scenario);
      return parseOrThrow(z.array(hourlyForecast), s.hourly(new Date()), "getHourlyForecast");
    });
  },

  async getDailyForecast(_farmId, opts) {
    return withDevSimulation(opts, () => {
      const { scenario } = readDevControls();
      const s = getScenario(scenario);
      return parseOrThrow(z.array(dailyForecast), s.daily(new Date()), "getDailyForecast");
    });
  },

  async getForecast(farmId, granularity: Granularity, opts) {
    return granularity === "hourly"
      ? this.getHourlyForecast(farmId, opts)
      : this.getDailyForecast(farmId, opts);
  },

  async getRisks(_farmId, opts) {
    return withDevSimulation(opts, () => {
      const { scenario, forcedState } = readDevControls();
      if (forcedState === "empty") return [];
      const s = getScenario(scenario);
      return parseOrThrow(z.array(weatherRisk), s.risks(new Date()), "getRisks");
    });
  },

  async getAlerts(farmId, query: Partial<AlertQuery>, opts): Promise<AlertPage> {
    return withDevSimulation(opts, () => {
      const now = new Date();
      ensureAlertStoreSeeded(farmId, now);

      let items = alertStore.filter((a) => a.farmId === farmId);
      if (query.type) items = items.filter((a) => a.type === query.type);
      if (query.riskLevel) items = items.filter((a) => a.riskLevel === query.riskLevel);
      if (query.status) items = items.filter((a) => a.status === query.status);

      const page = query.page ?? 1;
      const pageSize = query.pageSize ?? 20;
      const total = items.length;
      const paged = items.slice((page - 1) * pageSize, page * pageSize);

      return parseOrThrow(alertPage, { items: paged, total, page, pageSize }, "getAlerts");
    });
  },

  async updateAlert(alertId, patch) {
    return withDevSimulation(undefined, () => {
      const idx = alertStore.findIndex((a) => a.id === alertId);
      if (idx === -1) {
        throw new WeatherApiError({ code: "alert_not_found", message: `No alert with id ${alertId}` });
      }
      const current = alertStore[idx];
      if (current.status === "resolved" && patch.status === ("open" as never)) {
        // kept for symmetry with the backend's invalid_transition rule;
        // the type system already prevents "open" here, this just documents it
        throw new WeatherApiError({ code: "invalid_transition", message: "Cannot reopen a resolved alert." });
      }
      const updated: WeatherAlert = {
        ...current,
        status: patch.status,
        resolvedAt: patch.status === "resolved" ? new Date().toISOString() : current.resolvedAt,
      };
      alertStore[idx] = updated;
      return parseOrThrow(weatherAlert, updated, "updateAlert");
    });
  },

  async getRecommendations(_farmId, locale, opts) {
    return withDevSimulation(opts, () => {
      const { scenario, forcedState } = readDevControls();
      if (forcedState === "empty") return [];
      const s = getScenario(scenario);
      return parseOrThrow(
        z.array(recommendation),
        s.recommendations(new Date(), locale),
        "getRecommendations",
      );
    });
  },

  async getHistory(farmId, range, opts) {
    return withDevSimulation(opts, () => {
      const { scenario, forcedState } = readDevControls();
      const s = getScenario(scenario);
      const now = new Date();
      if (forcedState === "empty") {
        return parseOrThrow(
          weatherHistory,
          { farmId, range, daily: [], riskHistory: [] },
          "getHistory (empty)",
        );
      }
      return parseOrThrow(weatherHistory, s.history(now, range.from, range.to), "getHistory");
    });
  },
};
