import type { WeatherScenario } from "./types";
import type { WeatherRisk } from "../../types/weather.schemas";
import { isoWithOffset, isoDate, diurnalTempC, addHours, addDays, wobble } from "./_shared";
import { mockFarmContext } from "../farm-context";

export const windDustScenario: WeatherScenario = {
  id: "wind-dust",

  overview(now, farmId) {
    const tempC = diurnalTempC(now, { min: 22, max: 31 });
    return {
      farmId,
      location: mockFarmContext.location,
      current: {
        tempC,
        feelsLikeC: Number((tempC - 2).toFixed(1)),
        humidity: 30,
        windKmh: 42,
        rainProbability: 5,
        rainMm: 0,
        rainDetected: false,
        uvIndex: 6,
      },
      riskSummary: { low: 0, moderate: 1, high: 1, critical: 0 },
      activeAlerts: 2,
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
        tempC: diurnalTempC(t, { min: 22, max: 31 }),
        humidity: 30 + wobble(i, 5),
        windKmh: Math.max(15, 42 + wobble(i, 10)),
        rainProbability: 5,
        rainMm: 0,
      };
    });
  },

  daily(now) {
    return Array.from({ length: 7 }, (_, i) => {
      const d = addDays(now, i);
      return {
        date: isoDate(d),
        tempMinC: 20 + wobble(i, 1),
        tempMaxC: 31 + wobble(i, 1),
        rainProbability: 5,
        rainMm: 0,
        windMaxKmh: 48 + wobble(i, 5),
        uvIndexMax: 7,
      };
    });
  },

  risks(now): WeatherRisk[] {
    return [
      {
        id: "risk-wind-farm",
        type: "wind",
        level: "high",
        probability: 75,
        confidence: "high",
        expectedStart: isoWithOffset(now),
        expectedEnd: isoWithOffset(addHours(now, 6)),
        reasonKey: "weather.risks.wind.reason",
        reasonParams: { windKmh: 42 },
        ruleId: "wind.high.gust",
        inputs: { windKmh: 42 },
        zoneId: null,
        cropId: null,
      },
      {
        id: "risk-dust-storm-zone-3",
        type: "dust_storm",
        level: "moderate",
        // lower confidence: dust comes from a coarser-resolution data
        // source than wind/temperature (see backend doc §9 "Dust data resolution")
        probability: 48,
        confidence: "low",
        expectedStart: isoWithOffset(addHours(now, 2)),
        expectedEnd: isoWithOffset(addHours(now, 8)),
        reasonKey: "weather.risks.dustStorm.reason",
        reasonParams: { windKmh: 42 },
        ruleId: "dust-storm.moderate.wind-driven",
        inputs: { windKmh: 42, dust: 85 },
        zoneId: "zone-3",
        cropId: "wheat",
      },
    ];
  },

  alerts(now, farmId) {
    return [
      {
        id: "alert-wind-farm",
        farmId,
        zoneId: null,
        type: "weather_wind",
        riskLevel: "high",
        severity: "warning",
        status: "open",
        raisedAt: isoWithOffset(now),
        expectedAt: isoWithOffset(now),
        resolvedAt: null,
        affected: { zoneIds: ["zone-1", "zone-2", "zone-3"], cropIds: ["tomato", "cucumber", "wheat"] },
        actionKeys: ["weather.actions.secureStructures", "weather.actions.delayCanopyOpen"],
        assessmentId: "risk-wind-farm",
        origin: "rules",
      },
      {
        id: "alert-dust-storm-zone-3",
        farmId,
        zoneId: "zone-3",
        type: "weather_dust_storm",
        riskLevel: "moderate",
        severity: "warning",
        status: "open",
        raisedAt: isoWithOffset(now),
        expectedAt: isoWithOffset(addHours(now, 2)),
        resolvedAt: null,
        affected: { zoneIds: ["zone-3"], cropIds: ["wheat"] },
        actionKeys: ["weather.actions.closeVents"],
        assessmentId: "risk-dust-storm-zone-3",
        origin: "rules",
      },
    ];
  },

  recommendations(now, lang) {
    const windExplanation =
      lang === "ar"
        ? "رياح قوية متوقعة على المزرعة بالكامل — يُنصح بتأمين الهياكل وتأجيل فتح المظلات."
        : "Strong wind expected across the whole farm — secure structures and delay opening canopies.";
    const dustExplanation =
      lang === "ar"
        ? "احتمال عاصفة ترابية متوسطة في المنطقة 3 — دقة البيانات محدودة، يُنصح بإغلاق الفتحات احتياطيًا."
        : "Moderate chance of dust in Zone 3 — data resolution is limited here, close vents as a precaution.";
    return [
      {
        id: "rec-wind-farm",
        riskIds: ["risk-wind-farm"],
        priority: 1,
        actionKeys: ["weather.actions.secureStructures", "weather.actions.delayCanopyOpen"],
        explanation: windExplanation,
        lang,
        cropId: null,
        stageId: null,
        validUntil: isoWithOffset(addHours(now, 6)),
        origin: "rules+ai",
      },
      {
        id: "rec-dust-storm-zone-3",
        riskIds: ["risk-dust-storm-zone-3"],
        priority: 2,
        actionKeys: ["weather.actions.closeVents"],
        explanation: dustExplanation,
        lang,
        cropId: "wheat",
        stageId: "germination",
        validUntil: isoWithOffset(addHours(now, 8)),
        origin: "rules+ai",
      },
    ];
  },

  history(_now, from, to) {
    const days: { date: string; tempAvgC: number; rainMm: number; humidityAvg: number }[] = [];
    const riskHistory: { date: string; type: "wind" | "dust_storm"; level: "moderate" | "high" }[] = [];
    let cursor = new Date(from);
    const end = new Date(to);
    let i = 0;
    while (cursor <= end) {
      days.push({
        date: isoDate(cursor),
        tempAvgC: 26 + wobble(i, 2),
        rainMm: 0,
        humidityAvg: 32 + wobble(i, 4),
      });
      if (i % 3 === 0) {
        riskHistory.push({ date: isoDate(cursor), type: i % 6 === 0 ? "dust_storm" : "wind", level: "moderate" });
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
