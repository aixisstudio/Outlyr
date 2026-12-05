"use client";

import type { TelemetryEventName } from "@/lib/telemetry/events";

const VISITOR_KEY = "outlyr:telemetry-visitor";
const CONSENT_KEY = "outlyr:telemetry-consent";

export type TelemetryConsent = "accepted" | "declined" | null;

function randomVisitorId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replaceAll("-", "").slice(0, 32);
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 18)}`;
}

export function telemetryVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing) return existing;
    const created = randomVisitorId();
    window.localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return "ephemeral_visitor";
  }
}

export function getTelemetryConsent(): TelemetryConsent {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}

export function setTelemetryConsent(value: Exclude<TelemetryConsent, null>): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Local storage can be unavailable in hardened browsers.
  }
}

export function resetTelemetryIdentity(): void {
  try {
    window.localStorage.removeItem(VISITOR_KEY);
  } catch {
    // Best effort only.
  }
}

export function campaignMetadataFromSearch(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const output: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const) {
    const value = params.get(key)?.trim();
    if (value) output[key] = value.slice(0, 120);
  }
  return output;
}

export function trackTelemetry(
  event: TelemetryEventName,
  metadata: Record<string, string | number | boolean> = {},
): void {
  if (typeof window === "undefined" || getTelemetryConsent() !== "accepted") return;
  const payload = JSON.stringify({
    event,
    path: window.location.pathname,
    locale: document.documentElement.lang || "en",
    visitorId: telemetryVisitorId(),
    metadata: {
      viewport: window.innerWidth < 768 ? "mobile" : "desktop",
      ...campaignMetadataFromSearch(window.location.search),
      ...metadata,
    },
  });
  const blob = new Blob([payload], { type: "application/json" });
  if (navigator.sendBeacon?.("/api/telemetry", blob)) return;
  void fetch("/api/telemetry", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => undefined);
}
