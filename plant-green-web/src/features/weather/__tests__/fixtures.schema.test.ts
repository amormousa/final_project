import { describe, expect, it } from "vitest";
import { scenarios } from "../fixtures/scenarios";
import { MOCK_FARM_ID } from "../fixtures/farm-context";
import {
  weatherOverview,
  hourlyForecast,
  dailyForecast,
  weatherRisk,
  weatherAlert,
  recommendation,
  weatherHistory,
} from "../types/weather.schemas";
import { z } from "zod";

const FIXED_NOW = new Date("2026-11-28T12:00:00.000Z");
const FROM = "2026-09-01";
const TO = "2026-11-28";

describe.each(Object.entries(scenarios))("scenario: %s", (_name, scenario) => {
  it("overview() parses against weatherOverview", () => {
    const result = weatherOverview.safeParse(scenario.overview(FIXED_NOW, MOCK_FARM_ID));
    expect(result.success).toBe(true);
  });

  it("hourly() returns 24 items that parse against hourlyForecast", () => {
    const items = scenario.hourly(FIXED_NOW);
    expect(items).toHaveLength(24);
    const result = z.array(hourlyForecast).safeParse(items);
    expect(result.success).toBe(true);
  });

  it("daily() returns 7 items that parse against dailyForecast", () => {
    const items = scenario.daily(FIXED_NOW);
    expect(items).toHaveLength(7);
    const result = z.array(dailyForecast).safeParse(items);
    expect(result.success).toBe(true);
  });

  it("risks() parses against weatherRisk", () => {
    const result = z.array(weatherRisk).safeParse(scenario.risks(FIXED_NOW));
    expect(result.success).toBe(true);
  });

  it("alerts() parses against weatherAlert", () => {
    const result = z.array(weatherAlert).safeParse(scenario.alerts(FIXED_NOW, MOCK_FARM_ID));
    expect(result.success).toBe(true);
  });

  it("recommendations() parses against recommendation, for both languages", () => {
    for (const lang of ["ar", "en"] as const) {
      const result = z.array(recommendation).safeParse(scenario.recommendations(FIXED_NOW, lang));
      expect(result.success).toBe(true);
    }
  });

  it("history() parses against weatherHistory", () => {
    const result = weatherHistory.safeParse(scenario.history(FIXED_NOW, FROM, TO));
    expect(result.success).toBe(true);
  });
});

describe("determinism", () => {
  it("produces identical output for the same `now` across two calls (no Math.random, no live clock)", () => {
    const a = scenarios["heatwave-dry"].overview(FIXED_NOW, MOCK_FARM_ID);
    const b = scenarios["heatwave-dry"].overview(FIXED_NOW, MOCK_FARM_ID);
    expect(a).toEqual(b);
  });
});
