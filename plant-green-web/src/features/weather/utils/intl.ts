export type AppLocale = "ar" | "en";

const INTL_LOCALE: Record<AppLocale, string> = {
  ar: "ar-EG",
  en: "en-US",
};

export function formatTempC(tempC: number, locale: AppLocale): string {
  const value = new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: 0,
  }).format(tempC);
  return `${value}\u00B0C`; // °C — kept out of the raw string so it's never mistaken for a unit the number formatter produced
}

export function formatPercent(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value / 100);
}

export function formatWindKmh(windKmh: number, locale: AppLocale): string {
  const value = new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: 0,
  }).format(windKmh);
  return locale === "ar" ? `${value} كم/س` : `${value} km/h`;
}

export function formatDateTime(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function formatDate(isoDate: string, locale: AppLocale): string {
  // isoDate is a bare YYYY-MM-DD; append a time so Date() doesn't fall
  // back to the browser's local timezone parsing rules.
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}

export function formatHour(iso: string, locale: AppLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    hour: "numeric",
  }).format(new Date(iso));
}

/** True once `validUntil` has passed — drives the stale/offline indicator. */
export function isStale(validUntilIso: string, now: Date = new Date()): boolean {
  return new Date(validUntilIso).getTime() < now.getTime();
}
