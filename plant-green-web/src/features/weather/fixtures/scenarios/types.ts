import type {
  WeatherOverview,
  HourlyForecast,
  DailyForecast,
  WeatherRisk,
  WeatherAlert,
  Recommendation,
  WeatherHistory,
} from "../../types/weather.schemas";

export interface WeatherScenario {
  /** Short id used in `?weatherScenario=` and in the mock provider switch. */
  id: string;
  overview(now: Date, farmId: string): WeatherOverview;
  hourly(now: Date): HourlyForecast[];
  daily(now: Date): DailyForecast[];
  risks(now: Date): WeatherRisk[];
  /** Alerts derived from `risks()` — kept separate so the mock's in-memory
   *  ack/resolve store has something stable to start from. */
  alerts(now: Date, farmId: string): WeatherAlert[];
  recommendations(now: Date, lang: "ar" | "en"): Recommendation[];
  history(now: Date, from: string, to: string): WeatherHistory;
}
