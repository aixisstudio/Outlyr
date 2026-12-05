type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

const globalCache = globalThis as typeof globalThis & {
  __outlyrMemoryCache?: Map<string, CacheEntry<unknown>>;
};

function store(): Map<string, CacheEntry<unknown>> {
  globalCache.__outlyrMemoryCache ??= new Map();
  return globalCache.__outlyrMemoryCache;
}

export function getCached<T>(key: string): T | null {
  const entry = store().get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (entry.expiresAt < Date.now()) {
    store().delete(key);
    return null;
  }
  return entry.value;
}

export function setCached<T>(key: string, value: T, ttlMs: number): void {
  const cache = store();
  if (cache.size >= 160) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function stableKey(input: unknown): string {
  return JSON.stringify(input, (_key, value) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return Object.fromEntries(
        Object.entries(value).sort(([left], [right]) => left.localeCompare(right)),
      );
    }
    return value;
  });
}
