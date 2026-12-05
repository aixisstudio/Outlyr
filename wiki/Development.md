# Development

## Commands

```bash
npm ci
npm run dev
npm run typecheck
npm test
npm run lint
npm run build
```

## Verification expectations

All pull requests should pass typecheck, tests, lint and production build. User interface changes should be checked on desktop and mobile widths.

## Internationalization

New user-facing strings must use `t("English source string")` and must be included in `scripts/generate-translations.py` or discovered automatically from source. Run the generator, then validate dictionary parity with `npm test`.

## Telemetry rules

Events must avoid titles, raw queries, channel names, keys and precise locations. Prefer categorical buckets and aggregate dimensions.
