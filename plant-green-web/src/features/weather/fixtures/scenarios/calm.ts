import type { WeatherScenario } from "./types";
import { isoWithOffset, isoDate, diurnalTempC, addHours, addDays, wobble } from "./_shared";
import { mockFarmContext } from "../farm-context";

export const calmScenario: WeatherScenario = {
  id: "calm",

  overview(now, farmId) {
    const tempC = diurnalTempC(now, { min: 19, max: 29 });
    return {
      farmId,
      location: mockFarmContext.location,
      current: {
        tempC,
        feelsLikeC: Number((tempC - 1).toFixed(1)),
        humidity: 52,
        windKmh: 9.5,
        rainProbability: 8,
        rainMm: 0,
        rainDetected: false,
        uvIndex: 5,
      },
      riskSummary: { low: 0, moderate: 0, high: 0, critical: 0 },
      activeAlerts: 0,
      source: "mock",
      observedAt: isoWithOffset(now),
      fetchedAt: isoWithOffset(now),
      validUntil: isoWithOffset(addHours(now, 1)),
    };
  },

  hourly(now) {
    return Array.from({ length: 24 }, (_, i) => {
      const t = addHours(now, i);
      return {
        time: isoWithOffset(t),
        tempC: diurnalTempC(t, { min: 19, max: 29 }),
        humidity: 50 + Math.round(wobble(i, 5)),
        windKmh: 9 + wobble(i, 2),
        rainProbability: 8,
        rainMm: 0,
      };
    });
  },

  daily(now) {
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(now, i);
      return {
        date: isoDate(d),
        tempMinC: 18 + wobble(i, 1),
        tempMaxC: 29 + wobble(i, 1),
        rainProbability: 10,
        rainMm: 0,
        windMaxKmh: 14,
        uvIndexMax: 6,
      };
    });
  },

  risks() {
    return [];
  },

  alerts() {
    return [];
  },

  recommendations() {
    return [];
  },

  history(_now, from, to) {
    const days: { date: string; tempAvgC: number; rainMm: number; humidityAvg: number }[] = [];
    let cursor = new Date(from);
    const end = new Date(to);
    let i = 0;
    while (cursor <= end) {
      days.push({
        date: isoDate(cursor),
        tempAvgC: 24 + wobble(i, 2),
        rainMm: 0,
        humidityAvg: 50 + wobble(i, 4),
      });
      cursor = addDays(cursor, 1);
      i += 1;
    }
    return {
      farmId: mockFarmContext.farmId,
      range: { from, to },
      daily: days,
      riskHistory: [],
    };
  },
};
