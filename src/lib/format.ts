let activeLocale = "en";

export function setFormatLocale(locale: string): void {
  activeLocale = locale;
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat(activeLocale, {
    notation: "compact",
    maximumFractionDigits: value >= 100_000 ? 0 : 1,
  }).format(value);
}

export function wholeNumber(value: number): string {
  return new Intl.NumberFormat(activeLocale, { maximumFractionDigits: 0 }).format(value);
}

export function percent(value: number, digits = 1): string {
  return new Intl.NumberFormat(activeLocale, {
    style: "percent",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value / 100);
}

export function multiplier(value: number): string {
  return `${value >= 10 ? value.toFixed(0) : value.toFixed(1)}x`;
}

export function duration(seconds: number): string {
  if (seconds < 60) return `0:${String(Math.round(seconds)).padStart(2, "0")}`;
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.round(seconds % 60);
  if (minutes < 60) return `${minutes}:${String(remaining).padStart(2, "0")}`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h${String(minutes % 60).padStart(2, "0")}`;
}

export function ageLabel(days: number): string {
  const formatter = new Intl.RelativeTimeFormat(activeLocale, { numeric: "auto" });
  if (days < 1) return formatter.format(0, "day");
  if (days < 30) return formatter.format(-Math.round(days), "day");
  if (days < 365) return formatter.format(-Math.round(days / 30), "month");
  return formatter.format(-Number((days / 365).toFixed(1)), "year");
}

export function csvEscape(value: unknown): string {
  const text = String(value ?? "");
  if (/[",\n]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}
