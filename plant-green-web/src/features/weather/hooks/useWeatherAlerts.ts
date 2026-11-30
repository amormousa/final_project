import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { weatherApi } from "../api/weather.api";
import type { AlertPage, AlertQuery, WeatherAlert } from "../types/weather.schemas";
import { weatherKeys, useSelectedFarmId } from "./keys-and-farm";

export function useWeatherAlerts(query: Partial<AlertQuery> = {}) {
  const farmId = useSelectedFarmId();

  return useQuery({
    queryKey: weatherKeys.alerts(farmId ?? "none", query as Record<string, unknown>),
    queryFn: ({ signal }) => weatherApi.getAlerts(farmId!, query, { signal }),
    enabled: Boolean(farmId),
    staleTime: 60_000,
  });
}

export function useUpdateWeatherAlert() {
  const farmId = useSelectedFarmId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ alertId, status }: { alertId: string; status: "acked" | "resolved" }) =>
      weatherApi.updateAlert(alertId, { status }),

    onMutate: async ({ alertId, status }) => {
      if (!farmId) return;
      await queryClient.cancelQueries({ queryKey: weatherKeys.farm(farmId) });

      const previous = queryClient.getQueriesData<AlertPage>({
        queryKey: [...weatherKeys.farm(farmId), "alerts"],
      });

      previous.forEach(([key, page]) => {
        if (!page) return;
        queryClient.setQueryData<AlertPage>(key, {
          ...page,
          items: page.items.map((a: WeatherAlert) => (a.id === alertId ? { ...a, status } : a)),
        });
      });

      return { previous };
    },

    onError: (_err, _vars, context) => {
      context?.previous.forEach(([key, page]) => {
        queryClient.setQueryData(key, page);
      });
    },

    onSettled: () => {
      if (farmId) {
        queryClient.invalidateQueries({ queryKey: [...weatherKeys.farm(farmId), "alerts"] });
      }
    },
  });
}
