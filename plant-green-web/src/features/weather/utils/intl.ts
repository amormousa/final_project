export type AppLocale = "ar" | "en";

const INTL_LOCALE: Record<AppLocale, string> = {
  ar: "ar-EG",
  en: "en-US",
};

export function formatNumber(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatTempC(tempC: number, locale: AppLocale): string {
  const value = formatNumber(tempC, locale);
  return locale === "ar" ? `${value}\u00B0م` : `${value}\u00B0C`;
}

export function formatPercent(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(value / 100);
}

export function formatWindKmh(windKmh: number, locale: AppLocale): string {
  const value = formatNumber(windKmh, locale);
  return locale === "ar" ? `${value} كم/س` : `${value} km/h`;
}

export function formatRainMm(rainMm: number, locale: AppLocale): string {
  const value = new Intl.NumberFormat(INTL_LOCALE[locale], {
    maximumFractionDigits: 1,
  }).format(rainMm);
  return locale === "ar" ? `${value} مم` : `${value} mm`;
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
