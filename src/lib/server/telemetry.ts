import { z } from "zod";
import {
  TELEMETRY_EVENTS,
  type TelemetryEventInput,
  type TelemetryRecentEvent,
  type TelemetrySummary,
  type TelemetrySummaryItem,
} from "@/lib/telemetry/events";

const metadataValueSchema = z.union([z.string().max(120), z.number(), z.boolean()]);

const telemetryEventSchema = z.object({
  event: z.enum(TELEMETRY_EVENTS),
  path: z.string().min(1).max(180),
  locale: z.string().min(2).max(20).optional(),
  visitorId: z.string().regex(/^[A-Za-z0-9_-]{12,80}$/),
  metadata: z.record(z.string(), metadataValueSchema).optional(),
});

interface MemoryState {
  totalVisitors: Set<string>;
  dailyVisitors: Map<string, Set<string>>;
  totalEvents: number;
  dailyEvents: Map<string, number>;
  pages: Map<string, number>;
  actions: Map<string, number>;
  locales: Map<string, number>;
  countries: Map<string, number>;
  scanDepths: Map<string, number>;
  recentEvents: TelemetryRecentEvent[];
}

interface StoreShape {
  memory?: MemoryState;
}

function createMemoryState(): MemoryState {
  return {
    totalVisitors: new Set(),
    dailyVisitors: new Map(),
    totalEvents: 0,
    dailyEvents: new Map(),
    pages: new Map(),
    actions: new Map(),
    locales: new Map(),
    countries: new Map(),
    scanDepths: new Map(),
    recentEvents: [],
  };
}

function memoryState(): MemoryState {
  const store = globalThis as typeof globalThis & { __outlyrTelemetry?: StoreShape };
  store.__outlyrTelemetry ??= {};
  store.__outlyrTelemetry.memory ??= createMemoryState();
  const memory = store.__outlyrTelemetry.memory;
  memory.countries ??= new Map();
  memory.scanDepths ??= new Map();
  memory.locales ??= new Map();
  memory.pages ??= new Map();
  memory.actions ??= new Map();
  memory.dailyEvents ??= new Map();
  memory.dailyVisitors ??= new Map();
  memory.recentEvents ??= [];
  return memory;
}

export function resetTelemetryMemory(): void {
  const store = globalThis as typeof globalThis & { __outlyrTelemetry?: StoreShape };
  store.__outlyrTelemetry = { memory: createMemoryState() };
}

function utcDay(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function increment(map: Map<string, number>, key: string, amount = 1): void {
  map.set(key, (map.get(key) ?? 0) + amount);
}

function sortedItems(map: Map<string, number>, limit = 12): TelemetrySummaryItem[] {
  return [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function parsePairs(value: unknown): [string, number][] {
  if (Array.isArray(value)) {
    const pairs: [string, number][] = [];
    for (let index = 0; index < value.length; index += 2) {
      pairs.push([String(value[index]), Number(value[index + 1] ?? 0)]);
    }
    return pairs;
  }
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).map(([key, count]) => [key, Number(count)]);
  }
  return [];
}

function itemsFromPairs(value: unknown, limit = 12): TelemetrySummaryItem[] {
  return parsePairs(value)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function sanitizeTelemetryPath(path: string): string {
  if (!path.startsWith("/")) return "/";
  try {
    const url = new URL(path, "https://outlyr.local");
    const pathname = url.pathname.startsWith("/") ? url.pathname : "/";
    return pathname.slice(0, 120);
  } catch {
    return "/";
  }
}

function sanitizeMetadata(metadata?: Record<string, string | number | boolean>): Record<string, string | number | boolean> {
  const output: Record<string, string | number | boolean> = {};
  for (const [rawKey, rawValue] of Object.entries(metadata ?? {}).slice(0, 10)) {
    const key = rawKey.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
    if (!key) continue;
    if (typeof rawValue === "string") output[key] = rawValue.slice(0, 120);
    else output[key] = rawValue;
  }
  return output;
}

export function validateTelemetryEvent(input: unknown): TelemetryEventInput | null {
  const parsed = telemetryEventSchema.safeParse(input);
  if (!parsed.success) return null;
  return {
    ...parsed.data,
    path: sanitizeTelemetryPath(parsed.data.path),
    metadata: sanitizeMetadata(parsed.data.metadata),
  };
}

function upstashConfig(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? process.env.UPSTASH_REDIS_REST_KV_REST_API_URL)?.trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.UPSTASH_REDIS_REST_KV_REST_API_TOKEN)?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

async function upstashPipeline(commands: unknown[][]): Promise<Array<{ result?: unknown; error?: string }>> {
  const config = upstashConfig();
  if (!config) throw new Error("Upstash is not configured");
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(6_000),
  });
  if (!response.ok) throw new Error(`Upstash pipeline failed with ${response.status}`);
  return response.json() as Promise<Array<{ result?: unknown; error?: string }>>;
}

function recordMemory(input: TelemetryEventInput, createdAt = new Date(), country = "unknown"): void {
  const memory = memoryState();
  const day = utcDay(createdAt);
  memory.totalVisitors.add(input.visitorId);
  const dailySet = memory.dailyVisitors.get(day) ?? new Set<string>();
  dailySet.add(input.visitorId);
  memory.dailyVisitors.set(day, dailySet);
  memory.totalEvents += 1;
  increment(memory.dailyEvents, day);
  increment(memory.pages, input.path);
  increment(memory.actions, input.event);
  increment(memory.locales, input.locale ?? "unknown");
  increment(memory.countries, country);
  if (input.event === "scan_submitted" && typeof input.metadata?.depth === "string") {
    increment(memory.scanDepths, input.metadata.depth);
  }
  memory.recentEvents.unshift({
    ...input,
    locale: input.locale ?? "unknown",
    country,
    metadata: input.metadata ?? {},
    createdAt: createdAt.toISOString(),
  });
  memory.recentEvents = memory.recentEvents.slice(0, 100);
}

function memorySummary(): TelemetrySummary {
  const memory = memoryState();
  const day = utcDay();
  return {
    generatedAt: new Date().toISOString(),
    storage: "memory",
    totalVisitors: memory.totalVisitors.size,
    todayVisitors: memory.dailyVisitors.get(day)?.size ?? 0,
    totalEvents: memory.totalEvents,
    todayEvents: memory.dailyEvents.get(day) ?? 0,
    pages: sortedItems(memory.pages),
    actions: sortedItems(memory.actions),
    locales: sortedItems(memory.locales),
    countries: sortedItems(memory.countries),
    scanDepths: sortedItems(memory.scanDepths),
    recentEvents: memory.recentEvents.slice(0, 20),
  };
}

export async function recordTelemetryEvent(input: TelemetryEventInput, context: { country?: string } = {}): Promise<void> {
  const country = context.country ?? "unknown";
  if (!upstashConfig()) {
    recordMemory(input, new Date(), country);
    return;
  }
  const day = utcDay();
  const createdAt = new Date().toISOString();
  const recent: TelemetryRecentEvent = {
    ...input,
    locale: input.locale ?? "unknown",
    country,
    metadata: input.metadata ?? {},
    createdAt,
  };
  const commands: unknown[][] = [
    ["PFADD", "telemetry:v1:visitors:total", input.visitorId],
    ["PFADD", `telemetry:v1:visitors:day:${day}`, input.visitorId],
    ["EXPIRE", `telemetry:v1:visitors:day:${day}`, 60 * 60 * 24 * 120],
    ["INCR", "telemetry:v1:events:total"],
    ["INCR", `telemetry:v1:events:day:${day}`],
    ["EXPIRE", `telemetry:v1:events:day:${day}`, 60 * 60 * 24 * 120],
    ["HINCRBY", "telemetry:v1:pages", input.path, 1],
    ["HINCRBY", "telemetry:v1:actions", input.event, 1],
    ["HINCRBY", "telemetry:v1:locales", input.locale ?? "unknown", 1],
    ["HINCRBY", "telemetry:v1:countries", country, 1],
    ["LPUSH", "telemetry:v1:recent", JSON.stringify(recent)],
    ["LTRIM", "telemetry:v1:recent", 0, 99],
  ];
  if (input.event === "scan_submitted" && typeof input.metadata?.depth === "string") {
    commands.push(["HINCRBY", "telemetry:v1:scan-depths", input.metadata.depth, 1]);
  }
  try {
    await upstashPipeline(commands);
  } catch {
    recordMemory(input, new Date(), country);
  }
}

export async function readTelemetrySummary(): Promise<TelemetrySummary> {
  if (!upstashConfig()) return memorySummary();
  const day = utcDay();
  try {
    const results = await upstashPipeline([
      ["PFCOUNT", "telemetry:v1:visitors:total"],
      ["PFCOUNT", `telemetry:v1:visitors:day:${day}`],
      ["GET", "telemetry:v1:events:total"],
      ["GET", `telemetry:v1:events:day:${day}`],
      ["HGETALL", "telemetry:v1:pages"],
      ["HGETALL", "telemetry:v1:actions"],
      ["HGETALL", "telemetry:v1:locales"],
      ["HGETALL", "telemetry:v1:countries"],
      ["HGETALL", "telemetry:v1:scan-depths"],
      ["LRANGE", "telemetry:v1:recent", 0, 19],
    ]);
    const rawRecent = Array.isArray(results[9]?.result) ? results[9].result as string[] : [];
    return {
      generatedAt: new Date().toISOString(),
      storage: "upstash",
      totalVisitors: Number(results[0]?.result ?? 0),
      todayVisitors: Number(results[1]?.result ?? 0),
      totalEvents: Number(results[2]?.result ?? 0),
      todayEvents: Number(results[3]?.result ?? 0),
      pages: itemsFromPairs(results[4]?.result),
      actions: itemsFromPairs(results[5]?.result),
      locales: itemsFromPairs(results[6]?.result),
      countries: itemsFromPairs(results[7]?.result),
      scanDepths: itemsFromPairs(results[8]?.result),
      recentEvents: rawRecent.map((item) => {
        try { return JSON.parse(item) as TelemetryRecentEvent; } catch { return null; }
      }).filter((item): item is TelemetryRecentEvent => item !== null),
    };
  } catch {
    return memorySummary();
  }
}

export function telemetryCountryFromHeaders(headers: Headers): string {
  const raw = headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? headers.get("x-country-code") ?? "unknown";
  return /^[A-Z]{2}$/.test(raw) ? raw : "unknown";
}

export function telemetryAdminAuthorized(provided: string | null): boolean {
  const required = process.env.TELEMETRY_ADMIN_TOKEN?.trim();
  if (!required) return true;
  return provided === required;
}
