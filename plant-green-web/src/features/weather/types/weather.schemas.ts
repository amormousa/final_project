import { z } from "zod";
import { page } from "./common.schemas";

// ---------------------------------------------------------------------------
// Enums (D2 from the implementation plan: one riskLevel enum everywhere)
// ---------------------------------------------------------------------------

export const riskLevel = z.enum(["low", "moderate", "high", "critical"]);
export type RiskLevel = z.infer<typeof riskLevel>;

export const riskType = z.enum([
  "heat_stress",
  "frost",
  "dust_storm",
  "heavy_rain",
  "wind",
  "humidity",
]);
export type RiskType = z.infer<typeof riskType>;

export const confidence = z.enum(["low", "medium", "high"]);
export type Confidence = z.infer<typeof confidence>;

export const alertStatus = z.enum(["open", "acked", "resolved"]);
export type AlertStatus = z.infer<typeof alertStatus>;

export const alertSeverity = z.enum(["info", "warning", "critical"]);
export type AlertSeverity = z.infer<typeof alertSeverity>;

// origin tells the UI (and QA) whether AI touched this at all
export const origin = z.enum(["rules", "rules+ai"]);
export type Origin = z.infer<typeof origin>;

// ---------------------------------------------------------------------------
// Current conditions / overview
// ---------------------------------------------------------------------------

export const currentConditions = z.object({
  tempC: z.number(),
  feelsLikeC: z.number(),
  humidity: z.number().min(0).max(100),
  windKmh: z.number().min(0),
  rainProbability: z.number().min(0).max(100),
  rainMm: z.number().min(0),
  rainDetected: z.boolean(),
  uvIndex: z.number().min(0),
});
export type CurrentConditions = z.infer<typeof currentConditions>;

export const weatherOverview = z.object({
  farmId: z.string(),
  location: z.object({ latitude: z.number(), longitude: z.number() }),
  current: currentConditions,
  riskSummary: z.object({
    low: z.number().int().min(0),
    moderate: z.number().int().min(0),
    high: z.number().int().min(0),
    critical: z.number().int().min(0),
  }),
  activeAlerts: z.number().int().min(0),
  source: z.string(), // "mock" | "open-meteo" | "backend" (left as string: the
  // UI never branches on it, it only displays it — see isSampleData in weather.api.ts)
  observedAt: z.string().datetime({ offset: true }),
  fetchedAt: z.string().datetime({ offset: true }),
  validUntil: z.string().datetime({ offset: true }),
});
export type WeatherOverview = z.infer<typeof weatherOverview>;

// ---------------------------------------------------------------------------
// Forecast
// ---------------------------------------------------------------------------

export const hourlyForecast = z.object({
  time: z.string().datetime({ offset: true }),
  tempC: z.number(),
  humidity: z.number().min(0).max(100),
  windKmh: z.number().min(0),
  rainProbability: z.number().min(0).max(100),
  rainMm: z.number().min(0),
});
export type HourlyForecast = z.infer<typeof hourlyForecast>;

export const dailyForecast = z.object({
  date: z.string(), // YYYY-MM-DD
  tempMinC: z.number(),
  tempMaxC: z.number(),
  rainProbability: z.number().min(0).max(100),
  rainMm: z.number().min(0),
  windMaxKmh: z.number().min(0),
  uvIndexMax: z.number().min(0),
});
export type DailyForecast = z.infer<typeof dailyForecast>;

export const granularity = z.enum(["hourly", "daily"]);
export type Granularity = z.infer<typeof granularity>;

// ---------------------------------------------------------------------------
// Risk
// ---------------------------------------------------------------------------

export const weatherRisk = z.object({
  id: z.string(),
  type: riskType,
  level: riskLevel,
  probability: z.number().min(0).max(100),
  confidence,
  expectedStart: z.string().datetime({ offset: true }),
  expectedEnd: z.string().datetime({ offset: true }).nullable().optional(),
  reasonKey: z.string(),
  reasonParams: z.record(z.union([z.string(), z.number()])).optional(),
  ruleId: z.string(),
  // the exact metric values that satisfied the rule's condition — keeps
  // "why did this fire?" answerable without re-running the engine
  inputs: z.record(z.union([z.string(), z.number(), z.boolean()])),
  zoneId: z.string().nullable().optional(),
  cropId: z.string().nullable().optional(),
});
export type WeatherRisk = z.infer<typeof weatherRisk>;

// ---------------------------------------------------------------------------
// Alerts
// ---------------------------------------------------------------------------

export const weatherAlert = z.object({
  id: z.string(),
  farmId: z.string(),
  zoneId: z.string().nullable().optional(),
  type: z.string(), // e.g. "weather_heat_stress"
  riskLevel: riskLevel.nullable().optional(),
  severity: alertSeverity,
  status: alertStatus,
  raisedAt: z.string().datetime({ offset: true }),
  expectedAt: z.string().datetime({ offset: true }).nullable().optional(),
  resolvedAt: z.string().datetime({ offset: true }).nullable().optional(),
  affected: z.object({
    zoneIds: z.array(z.string()).default([]),
    cropIds: z.array(z.string()).default([]),
  }),
  actionKeys: z.array(z.string()),
  assessmentId: z.string().nullable().optional(),
  origin,
});
export type WeatherAlert = z.infer<typeof weatherAlert>;

export const alertQuery = z.object({
  type: z.string().optional(),
  riskLevel: riskLevel.optional(),
  status: alertStatus.optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
});
export type AlertQuery = z.infer<typeof alertQuery>;

export const alertPage = page(weatherAlert);
export type AlertPage = z.infer<typeof alertPage>;

// ---------------------------------------------------------------------------
// Recommendations
// ---------------------------------------------------------------------------

export const recommendation = z.object({
  id: z.string(),
  riskIds: z.array(z.string()),
  priority: z.number().int().min(1),
  actionKeys: z.array(z.string()),
  explanation: z.string(),
  lang: z.enum(["ar", "en"]),
  cropId: z.string().nullable().optional(),
  stageId: z.string().nullable().optional(),
  validUntil: z.string().datetime({ offset: true }),
  origin,
});
export type Recommendation = z.infer<typeof recommendation>;

// ---------------------------------------------------------------------------
// History
// ---------------------------------------------------------------------------

export const weatherHistory = z.object({
  farmId: z.string(),
  range: z.object({ from: z.string(), to: z.string() }),
  daily: z.array(
    z.object({
      date: z.string(),
      tempAvgC: z.number(),
      rainMm: z.number().min(0),
      humidityAvg: z.number().min(0).max(100),
    }),
  ),
  riskHistory: z.array(
    z.object({
      date: z.string(),
      type: riskType,
      level: riskLevel,
    }),
  ),
});
export type WeatherHistory = z.infer<typeof weatherHistory>;

export const dateRange = z.object({ from: z.string(), to: z.string() });
export type DateRange = z.infer<typeof dateRange>;
