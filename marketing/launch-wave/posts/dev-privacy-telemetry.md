# Building privacy-first product telemetry that is still useful

Channel: dev
Audience: Privacy engineering article
Timing: One article per week
Status: ready

Product analytics often fail in two directions: collect everything, or collect nothing and learn nothing.

A better middle ground is privacy-first aggregate telemetry.

## The boundary

Outlyr's telemetry intentionally avoids:

1. API keys
2. raw search queries
3. video titles
4. channel names
5. precise IP addresses
6. watchlist contents

It measures aggregate product usage instead: visitors, pages, high-level actions, interface language, coarse hosting region and scan depth.

## Why scan depth is safe but queries are not

Scan depth is categorical. It says whether the user chose a fast or deep scan. A raw query can reveal niche strategy, clients, personal interests or confidential projects.

That distinction is the design rule: collect categorical product behavior, not user content.

## Consent and storage

Telemetry starts only after consent. Production storage uses aggregate counters. Recent events are capped and metadata is sanitized. Country is accepted only as a coarse uppercase region supplied by the hosting platform.

## The lesson

Useful telemetry does not require surveillance. If a metric cannot be explained clearly to a user, it probably does not belong in the product.

Outlyr is open source, including the telemetry implementation: https://github.com/aixisstudio/Outlyr

Disclosure: I built Outlyr. This article was drafted with AI assistance and checked for technical accuracy.

Primary link: https://outlyr-three.vercel.app?utm_source=devto&utm_medium=article&utm_campaign=outlyr_launch_wave&utm_content=dev_privacy-telemetry

Repository: https://github.com/aixisstudio/Outlyr

Compliance notes: Publish as substantial educational content. AI assistance disclosure is included. Do not publish thin promotional copies.
