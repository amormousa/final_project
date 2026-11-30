import { calmScenario } from "./calm";
import { heatwaveDryScenario } from "./heatwave-dry";
import { windDustScenario } from "./wind-dust";
import type { WeatherScenario } from "./types";

export const scenarios = {
  calm: calmScenario,
  "heatwave-dry": heatwaveDryScenario,
  "wind-dust": windDustScenario,
  // "cold-wet": added in Step 3 alongside the frost/heavy-rain/humidity rules
} satisfies Record<string, WeatherScenario>;

export type ScenarioName = keyof typeof scenarios;

export const DEFAULT_SCENARIO: ScenarioName = "calm";

export function getScenario(name: string | null | undefined): WeatherScenario {
  if (name && name in scenarios) {
    return scenarios[name as ScenarioName];
  }
  return scenarios[DEFAULT_SCENARIO];
}

export type { WeatherScenario } from "./types";
