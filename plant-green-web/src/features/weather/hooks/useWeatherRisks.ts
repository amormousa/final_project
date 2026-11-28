import { useQuery } from "@tanstack/react-query";
import { weatherApi } from "../api/weather.api";
import { weatherKeys, useSelectedFarmId } from "./keys-and-farm";

export function useWeatherRisks() {
  const farmId = useSelectedFarmId();

  return useQuery({
    queryKey: weatherKeys.risks(farmId ?? "none"),
    queryFn: ({ signal }) => weatherApi.getRisks(farmId!, { signal }),
    enabled: Boolean(farmId),
    staleTime: 5 * 60_000,
    refetchInterval: 15 * 60_000,
  });
}
