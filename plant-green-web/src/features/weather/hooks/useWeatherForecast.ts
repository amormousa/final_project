import { useQuery } from "@tanstack/react-query";
import { weatherApi } from "../api/weather.api";
import type { Granularity } from "../types/weather.schemas";
import { weatherKeys, useSelectedFarmId } from "./keys-and-farm";

export function useWeatherForecast(granularity: Granularity) {
  const farmId = useSelectedFarmId();

  return useQuery({
    queryKey: weatherKeys.forecast(farmId ?? "none", granularity),
    queryFn: ({ signal }) => weatherApi.getForecast(farmId!, granularity, { signal }),
    enabled: Boolean(farmId),
    staleTime: 15 * 60_000,
    refetchInterval: 15 * 60_000,
  });
}
