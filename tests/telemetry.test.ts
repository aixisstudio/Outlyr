import { beforeEach, describe, expect, it } from "vitest";
import {
  readTelemetrySummary,
  recordTelemetryEvent,
  resetTelemetryMemory,
  sanitizeTelemetryPath,
  telemetryAdminAuthorized,
  telemetryCountryFromHeaders,
  validateTelemetryEvent,
} from "@/lib/server/telemetry";

const validEvent = {
  event: "scan_submitted",
  path: "/?q=sensitive",
  locale: "fr",
  visitorId: "visitor_123456789",
  metadata: { depth: "fast", customQuery: true },
} as const;

describe("telemetry validation", () => {
  beforeEach(() => resetTelemetryMemory());

  it("accepts valid privacy-safe events and strips query strings", () => {
    const event = validateTelemetryEvent(validEvent);
    expect(event?.event).toBe("scan_submitted");
    expect(event?.path).toBe("/");
    expect(event?.metadata?.depth).toBe("fast");
  });

  it("rejects unknown actions and invalid visitor identifiers", () => {
    expect(validateTelemetryEvent({ ...validEvent, event: "read_api_key" })).toBeNull();
    expect(validateTelemetryEvent({ ...validEvent, visitorId: "bad spaces" })).toBeNull();
  });

  it("sanitizes unusual paths defensively", () => {
    expect(sanitizeTelemetryPath("/telemetry?token=secret")).toBe("/telemetry");
    expect(sanitizeTelemetryPath("not a url")).toBe("/");
  });
});

describe("memory telemetry summary", () => {
  beforeEach(() => resetTelemetryMemory());

  it("counts total visitors, daily visitors, pages and actions", async () => {
    const first = validateTelemetryEvent(validEvent);
    const second = validateTelemetryEvent({ ...validEvent, event: "scan_completed", visitorId: "visitor_987654321", metadata: { results: 15 } });
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    await recordTelemetryEvent(first!);
    await recordTelemetryEvent(second!);
    const summary = await readTelemetrySummary();
    expect(summary.storage).toBe("memory");
    expect(summary.totalVisitors).toBe(2);
    expect(summary.todayVisitors).toBe(2);
    expect(summary.totalEvents).toBe(2);
    expect(summary.todayEvents).toBe(2);
    expect(summary.actions.map((item) => item.label)).toEqual(expect.arrayContaining(["scan_submitted", "scan_completed"]));
    expect(summary.pages[0]).toEqual({ label: "/", count: 2 });
    expect(summary.scanDepths[0]).toEqual({ label: "fast", count: 1 });
    expect(summary.countries[0]).toEqual({ label: "unknown", count: 2 });
  });
});

describe("coarse geography", () => {
  it("accepts only uppercase two-letter hosting region codes", () => {
    expect(telemetryCountryFromHeaders(new Headers({ "x-vercel-ip-country": "FR" }))).toBe("FR");
    expect(telemetryCountryFromHeaders(new Headers({ "cf-ipcountry": "JP" }))).toBe("JP");
    expect(telemetryCountryFromHeaders(new Headers({ "x-vercel-ip-country": "paris" }))).toBe("unknown");
    expect(telemetryCountryFromHeaders(new Headers())).toBe("unknown");
  });
});

describe("telemetry admin authorization", () => {
  it("allows access when no token is configured", () => {
    const previous = process.env.TELEMETRY_ADMIN_TOKEN;
    delete process.env.TELEMETRY_ADMIN_TOKEN;
    expect(telemetryAdminAuthorized(null)).toBe(true);
    if (previous === undefined) delete process.env.TELEMETRY_ADMIN_TOKEN;
    else process.env.TELEMETRY_ADMIN_TOKEN = previous;
  });

  it("requires the configured token exactly", () => {
    const previous = process.env.TELEMETRY_ADMIN_TOKEN;
    process.env.TELEMETRY_ADMIN_TOKEN = "secret";
    expect(telemetryAdminAuthorized(null)).toBe(false);
    expect(telemetryAdminAuthorized("wrong")).toBe(false);
    expect(telemetryAdminAuthorized("secret")).toBe(true);
    if (previous === undefined) delete process.env.TELEMETRY_ADMIN_TOKEN;
    else process.env.TELEMETRY_ADMIN_TOKEN = previous;
  });
});
