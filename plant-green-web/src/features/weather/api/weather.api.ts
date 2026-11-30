import type {
  WeatherOverview,
  HourlyForecast,
  DailyForecast,
  Granularity,
  WeatherRisk,
  WeatherAlert,
  AlertQuery,
  AlertPage,
  Recommendation,
  WeatherHistory,
  DateRange,
} from "../types/weather.schemas";
import { mockProvider } from "./providers/mock.provider";

export type RequestOpts = { signal?: AbortSignal };

/**
 * One interface, three possible implementations (mock, open-meteo,
 * backend). Components and hooks only ever see this — they never know
 * or care which provider actually answered. Matches the backend's
 * documented API 1:1 (see "Plant Green — Weather Intelligence: Backend
 * Design & API Reference", §6), so swapping VITE_WEATHER_MODE later
 * changes nothing above this file.
 */
export interface WeatherProvider {
  getOverview(farmId: string, opts?: RequestOpts): Promise<WeatherOverview>;
  getHourlyForecast(farmId: string, opts?: RequestOpts): Promise<HourlyForecast[]>;
  getDailyForecast(farmId: string, opts?: RequestOpts): Promise<DailyForecast[]>;
  getForecast(farmId: string, granularity: Granularity, opts?: RequestOpts): Promise<HourlyForecast[] | DailyForecast[]>;
  getRisks(farmId: string, opts?: RequestOpts): Promise<WeatherRisk[]>;
  getAlerts(farmId: string, query: Partial<AlertQuery>, opts?: RequestOpts): Promise<AlertPage>;
  updateAlert(alertId: string, patch: { status: "acked" | "resolved" }): Promise<WeatherAlert>;
  getRecommendations(farmId: string, locale: "ar" | "en", opts?: RequestOpts): Promise<Recommendation[]>;
  getHistory(farmId: string, range: DateRange, opts?: RequestOpts): Promise<WeatherHistory>;
}

type Mode = "mock" | "live" | "backend";

function readMode(): Mode {
  const raw = import.meta.env.VITE_WEATHER_MODE;
  if (raw === "live" || raw === "backend") return raw;
  return "mock";
}

const mode = readMode();

const providers: Partial<Record<Mode, WeatherProvider>> = {
  mock: mockProvider,
  // live: openMeteoProvider,       // added in Step 6 — dev/demo only
  // backend: backendProvider,      // added once the backend contract is live
};

export const weatherApi: WeatherProvider = providers[mode] ?? mockProvider;

/** Drives the "Sample data" badge — true whenever the data on screen is mock, not live or backend-sourced. */
export const isSampleData = mode === "mock";

export const weatherMode = mode;
