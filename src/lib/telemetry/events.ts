export const TELEMETRY_EVENTS = [
  "page_view",
  "scan_submitted",
  "scan_completed",
  "scan_failed",
  "video_opened",
  "watchlist_toggled",
  "export_csv",
  "export_json",
  "export_brief",
  "language_changed",
  "api_key_validation_started",
  "api_key_validation_completed",
  "telemetry_consent",
] as const;

export type TelemetryEventName = (typeof TELEMETRY_EVENTS)[number];

export interface TelemetryEventInput {
  event: TelemetryEventName;
  path: string;
  locale?: string;
  visitorId: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface TelemetrySummaryItem {
  label: string;
  count: number;
}

export interface TelemetryRecentEvent {
  event: TelemetryEventName;
  path: string;
  locale: string;
  visitorId: string;
  metadata: Record<string, string | number | boolean>;
  country: string;
  createdAt: string;
}

export interface TelemetrySummary {
  generatedAt: string;
  storage: "memory" | "upstash";
  totalVisitors: number;
  todayVisitors: number;
  totalEvents: number;
  todayEvents: number;
  pages: TelemetrySummaryItem[];
  actions: TelemetrySummaryItem[];
  locales: TelemetrySummaryItem[];
  countries: TelemetrySummaryItem[];
  scanDepths: TelemetrySummaryItem[];
  recentEvents: TelemetryRecentEvent[];
}
