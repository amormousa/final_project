/**
 * Every scenario is a pure function of `now` (and farm context). No
 * Math.random, no reading the real clock internally — that's what keeps
 * fixtures deterministic for tests and screenshots (companion doc, Step 1).
 */

const EGYPT_OFFSET = "+02:00";

/** Format a Date as the ISO-8601-with-offset string every schema expects. */
export function isoWithOffset(date: Date): string {
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return (
    `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}` +
    EGYPT_OFFSET
  );
}

export function isoDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

/**
 * A smooth diurnal temperature curve: coolest a couple of hours before
 * sunrise, hottest mid-afternoon. `hourOffset` lets a scenario shift the
 * curve (e.g. a heatwave keeps nights warmer too).
 */
export function diurnalTempC(
  date: Date,
  { min, max, peakHour = 15 }: { min: number; max: number; peakHour?: number },
): number {
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60;
  const amplitude = (max - min) / 2;
  const mid = (max + min) / 2;
  // cosine centered on peakHour, period 24h
  const radians = ((hour - peakHour) / 24) * 2 * Math.PI;
  return Number((mid + amplitude * Math.cos(radians)).toFixed(1));
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/** Simple seeded pseudo-variation so repeated days aren't perfectly identical, but still deterministic. */
export function wobble(seed: number, amplitude: number): number {
  return Math.sin(seed * 12.9898) * amplitude;
}
