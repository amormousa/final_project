import type { WeatherScenario } from "./types";
import type { WeatherRisk } from "../../types/weather.schemas";
import { isoWithOffset, isoDate, diurnalTempC, addHours, addDays, wobble } from "./_shared";
import { mockFarmContext } from "../farm-context";

const RULE_ID = "heat-stress.high";

export const heatwaveDryScenario: WeatherScenario = {
  id: "heatwave-dry",

  overview(now, farmId) {
    const tempC = diurnalTempC(now, { min: 28, max: 42 });
    return {
      farmId,
      location: mockFarmContext.location,
      current: {
        tempC,
        feelsLikeC: Number((tempC + 3.5).toFixed(1)),
        humidity: 16,
        windKmh: 11,
        rainProbability: 0,
        rainMm: 0,
        rainDetected: false,
        uvIndex: 10,
      },
      riskSummary: { low: 0, moderate: 1, high: 1, critical: 0 },
      activeAlerts: 1,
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
        tempC: diurnalTempC(t, { min: 28, max: 42 }),
        humidity: Math.max(10, 18 + wobble(i, 4)),
        windKmh: 11 + wobble(i, 2),
        rainProbability: 0,
        rainMm: 0,
      };
    });
  },

  daily(now) {
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(now, i);
      return {
        date: isoDate(d),
        tempMinC: 26 + wobble(i, 1),
        tempMaxC: 41 + wobble(i, 1.5),
        rainProbability: 2,
        rainMm: 0,
        windMaxKmh: 18,
        uvIndexMax: 10,
      };
    });
  },

  risks(now): WeatherRisk[] {
    const expectedStart = addHours(now, 1);
    const expectedEnd = addHours(now, 5);
    return [
      {
        id: "risk-heat-stress-zone-1",
        type: "heat_stress",
        level: "high",
        probability: 82,
        confidence: "high",
        expectedStart: isoWithOffset(expectedStart),
        expectedEnd: isoWithOffset(expectedEnd),
        reasonKey: "weather.risks.heatStress.reason",
        reasonParams: { tempC: 41.5, humidity: 15 },
        ruleId: RULE_ID,
        inputs: { tempC: 41.5, humidity: 15 },
        zoneId: "zone-1",
        cropId: "tomato",
      },
      {
        id: "risk-humidity-zone-2",
        type: "humidity",
        level: "moderate",
        probability: 55,
        confidence: "medium",
        expectedStart: isoWithOffset(now),
        expectedEnd: null,
        reasonKey: "weather.risks.lowHumidity.reason",
        reasonParams: { humidity: 16 },
        ruleId: "humidity.moderate.low",
        inputs: { humidity: 16 },
        zoneId: "zone-2",
        cropId: "cucumber",
      },
    ];
  },

  alerts(now, farmId) {
    return [
      {
        id: "alert-heat-stress-zone-1",
        farmId,
        zoneId: "zone-1",
        type: "weather_heat_stress",
        riskLevel: "high",
        severity: "warning",
        status: "open",
        raisedAt: isoWithOffset(now),
        expectedAt: isoWithOffset(addHours(now, 1)),
        resolvedAt: null,
        affected: { zoneIds: ["zone-1"], cropIds: ["tomato"] },
        actionKeys: ["weather.actions.increaseShadeNet", "weather.actions.checkSoilMoisture"],
        assessmentId: "risk-heat-stress-zone-1",
        origin: "rules",
      },
    ];
  },

  recommendations(now, lang) {
    const explanation =
      lang === "ar"
        ? "درجات الحرارة مرتفعة والرطوبة منخفضة على محصول الطماطم — يُنصح بزيادة التظليل ومراقبة رطوبة التربة."
        : "High temperatures with low humidity on the tomato zone — increase shade and check soil moisture.";
    return [
      {
        id: "rec-heat-stress-zone-1",
        riskIds: ["risk-heat-stress-zone-1"],
        priority: 1,
        actionKeys: ["weather.actions.increaseShadeNet", "weather.actions.checkSoilMoisture"],
        explanation,
        lang,
        cropId: "tomato",
        stageId: "flowering",
        validUntil: isoWithOffset(addHours(now, 5)),
        origin: "rules+ai",
      },
    ];
  },

  history(_now, from, to) {
    const days: { date: string; tempAvgC: number; rainMm: number; humidityAvg: number }[] = [];
    const riskHistory: { date: string; type: "heat_stress"; level: "moderate" | "high" }[] = [];
    let cursor = new Date(from);
    const end = new Date(to);
    let i = 0;
    while (cursor <= end) {
      days.push({
        date: isoDate(cursor),
        tempAvgC: 34 + wobble(i, 2),
        rainMm: 0,
        humidityAvg: 18 + wobble(i, 3),
      });
      if (i % 4 === 0) {
        riskHistory.push({ date: isoDate(cursor), type: "heat_stress", level: i % 8 === 0 ? "high" : "moderate" });
      }
      cursor = addDays(cursor, 1);
      i += 1;
    }
    return {
      farmId: mockFarmContext.farmId,
      range: { from, to },
      daily: days,
      riskHistory,
    };
  },
};
