# Telemetry

Outlyr telemetry is privacy-first, consent based and aggregate.

## What is collected

- Anonymous browser profile identifiers stored in local storage.
- Total visitors and daily visitors.
- Product pages visited.
- High-level product actions such as scan submitted, scan completed, detail opened, export used, language changed and API key validation started.
- Coarse technical context such as mobile or desktop viewport and interface language.

## What is not collected

- YouTube API keys.
- Raw search queries.
- Video titles.
- Precise IP addresses.
- Watchlist contents or channel names.

## Storage

Development uses memory when no external storage is configured. Production should use Upstash Redis:

```bash
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
# Vercel Marketplace aliases also supported:
UPSTASH_REDIS_REST_KV_REST_API_URL=
UPSTASH_REDIS_REST_KV_REST_API_TOKEN=
TELEMETRY_ADMIN_TOKEN=
```

The production dashboard is available at <https://outlyr-three.vercel.app/telemetry>. If `TELEMETRY_ADMIN_TOKEN` is set, the dashboard asks for that token before revealing metrics.
