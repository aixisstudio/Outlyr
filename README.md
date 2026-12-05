# Outlyr

Find YouTube videos that beat their channel, not just videos that look big.

Outlyr is a public YouTube outlier research application. It ranks videos by channel-relative lift, momentum, engagement, recency and audience leverage, then explains why each result is breaking out and how to ethically adapt the underlying packaging mechanism.

## Why it exists

Raw view counts mostly reward channel size. A useful outlier tool has to answer a harder question: did this video outperform the audience baseline that its channel normally carries?

Outlyr therefore treats the channel median as the primary reference point:

- `2x` is meaningful relative overperformance
- `5x` is a strong breakout worth studying
- `10x` or more is exceptional channel-relative performance

Subscriber-only proxies are supported when deep channel sampling is unavailable, but they are visibly labeled and receive lower confidence.

## Product features

- Channel-relative outlier scoring with visible confidence
- Exact baselines segmented by Shorts versus long-form uploads
- Duration-aware comparable samples where enough evidence exists
- Views-per-hour momentum inside the current result set
- Engagement rate, audience leverage and robust statistical evidence
- Advanced filters for channel size, multiplier, views, engagement, age, language, region, duration and format
- Fast and deep scan modes with quota-conscious server caching
- Breakout cards and a dense analysis table
- Video detail sheet with score decomposition, risks, evidence and adaptation guidance
- Pattern radar that clusters repeated topics and packaging mechanisms
- Watchlist persisted in local storage
- CSV and JSON exports
- Fully usable demo mode with no API key
- Live mode through YouTube Data API v3
- Responsive dark interface built with Base UI primitives and coss components

## Scoring model

The composite score is intentionally transparent:

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

Exact baselines use median views from comparable uploads. When enough baseline videos exist, Outlyr also computes a robust z score using median absolute deviation. Confidence reflects baseline quality, comparable sample size and video age.

Public YouTube data cannot expose retention, click-through rate, private traffic sources or revenue. Outlyr is a research ranking system, not a prediction engine.

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Demo mode starts immediately.

For live data, use either the guided key setup in the interface or configure a server key:

```bash
cp .env.example .env.local
# add YOUTUBE_API_KEY
```

Browser keys are sent only to the local application API route and are persisted in local storage. A server-side `YOUTUBE_API_KEY` takes precedence over a browser key and is the recommended production setup because visitors do not need to configure anything.

The integrated setup assistant links to the correct Google Cloud steps, validates a pasted key with a lightweight `videos.list` call and distinguishes the common failure modes: incomplete format, rejected key, API not enabled, application restriction, exhausted quota and network failure.

For a public deployment, configure `YOUTUBE_API_KEY` in the hosting environment, restrict the key to YouTube Data API v3 and use application restrictions appropriate for the server. Never commit the key to the repository.

## Verification

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

The test suite currently covers scoring, filtering and pattern clustering. CI runs the complete verification chain on pushes and pull requests.

## Architecture

```text
src/app                 Next.js app routes
src/app/api/search      validated search endpoint
src/lib/scoring.ts      transparent statistical scoring
src/lib/signals.ts      title and packaging signal extraction
src/lib/patterns.ts     repeated-pattern clustering
src/lib/server/youtube.ts
                        demo data, live ingestion, baseline assembly and caching
src/components/outlyr   product interface
src/components/ui       reusable Base UI/coss primitives
```

## API

`POST /api/search`

```json
{
  "filters": {
    "query": "creator systems",
    "format": "all",
    "scanDepth": "fast",
    "maxAgeDays": 180
  }
}
```

The route validates the complete filter object with zod. It returns ranked video analyses plus metadata about scan depth, exact baselines, estimated quota use, cache status and warnings.

## License

MIT. See `LICENSE`.
