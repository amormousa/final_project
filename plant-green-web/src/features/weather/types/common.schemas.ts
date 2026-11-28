import { z } from "zod";

/**
 * Shared pagination envelope used by every paginated endpoint in the
 * platform: { items, total, page, pageSize }. Mirrors the backend contract
 * (see "Plant Green — Weather Intelligence: Backend Design & API Reference", §3).
 */
export function page<T extends z.ZodTypeAny>(item: T) {
  return z.object({
    items: z.array(item),
    total: z.number().int().min(0),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
  });
}

/**
 * RFC 7807 Problem Details — the shape every error response on the
 * platform uses. `traceId` is optional because mock providers don't
 * have a real trace id to put there.
 */
export const problemDetails = z.object({
  code: z.string(),
  message: z.string(),
  traceId: z.string().optional(),
});
export type ProblemDetails = z.infer<typeof problemDetails>;

/**
 * Thrown by any WeatherProvider (mock, live, backend) on a non-2xx
 * response. Components never see raw fetch errors — they see this,
 * with `.problem.code` matching the backend's error code table
 * (farm_not_found, weather_unavailable, invalid_granularity, ...).
 */
export class WeatherApiError extends Error {
  public readonly problem: ProblemDetails;

  constructor(problem: ProblemDetails) {
    super(problem.message);
    this.name = "WeatherApiError";
    this.problem = problem;
  }
}
