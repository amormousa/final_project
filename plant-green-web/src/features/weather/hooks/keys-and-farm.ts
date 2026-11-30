import { useFarmContext } from "../../header/hooks/useFarmContext";

export function useSelectedFarmId(): string | undefined {
  return useFarmContext().selectedFarm?.id;
}

const farmKey = (farmId: string) => ["weather", farmId] as const;

export const weatherKeys = {
  farm: farmKey,
  overview: (farmId: string) => [...farmKey(farmId), "overview"] as const,
  forecast: (farmId: string, granularity: "hourly" | "daily") =>
    [...farmKey(farmId), "forecast", granularity] as const,
  risks: (farmId: string) => [...farmKey(farmId), "risks"] as const,
  alerts: (farmId: string, query: Record<string, unknown>) =>
    [...farmKey(farmId), "alerts", query] as const,
  recommendations: (farmId: string, lang: "ar" | "en") =>
    [...farmKey(farmId), "recommendations", lang] as const,
  history: (farmId: string, from: string, to: string) =>
    [...farmKey(farmId), "history", from, to] as const,
};
