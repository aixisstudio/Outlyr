<div align="center">

<img src="public/brand/outlyr-mark.svg" width="96" alt="Outlyr"/>

# Outlyr

**Find the videos that beat their channel, not just the videos that look big.**

A million views can be ordinary. Outlyr shows when a smaller video is the real breakout.

[![CI](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/ci.yml?style=for-the-badge&label=43%20tests)](https://github.com/aixisstudio/Outlyr/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/aixisstudio/Outlyr/codeql.yml?style=for-the-badge&label=CodeQL)](https://github.com/aixisstudio/Outlyr/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0f172a?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-web%20%C2%B7%20Vercel-0f172a?style=for-the-badge)](https://outlyr-three.vercel.app)
[![Languages](https://img.shields.io/badge/languages-8-8b5cf6?style=for-the-badge)](#internationalization)
[![Stars](https://img.shields.io/github/stars/aixisstudio/Outlyr?style=for-the-badge&color=gold)](https://github.com/aixisstudio/Outlyr/stargazers)

[Open the app](https://outlyr-three.vercel.app) ·
[Methodology](https://outlyr-three.vercel.app/methodology) ·
[Documentation](https://aixisstudio.github.io/Outlyr/) ·
[Wiki](https://github.com/aixisstudio/Outlyr/wiki) ·
[Discussions](https://github.com/aixisstudio/Outlyr/discussions) ·
[Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Русский](README.ru.md) · [日本語](README.ja.md) · [Português](README.pt-BR.md) · [中文](README.zh-CN.md)

<img src="docs/assets/outlyr-hero.png" alt="Outlyr breakout research interface in demo mode"/>

</div>

## The one question raw view counts never answer

Every YouTube research tool can show what looks big. Outlyr asks whether the video beat the audience its channel normally carries.

```text
1,000,000 views on a 10M subscriber channel: expected distribution.
80,000 views on a 12K subscriber channel: a packaging signal worth studying.
```

That difference is the product. Outlyr compares every video with the channel's own baseline, then explains the evidence, the risk and the packaging mechanism you can ethically adapt. **Copy the mechanism, never the video.**

![Outlyr breakout board with ranked channel-relative videos](docs/assets/outlyr-board.png)

## English

**Outlyr** is an open-source YouTube outlier research application. It ranks public videos by channel-relative lift, momentum, engagement, recency and audience leverage, then turns the strongest signals into research briefs you can use before writing a title, packaging a video or studying a niche. **Demo mode works without a key. Live scans use your own YouTube Data API key or a server key. MIT licensed.**

## Use it in 30 seconds

| Mode | What to do |
|---|---|
| **Try it now** | Open [outlyr-three.vercel.app](https://outlyr-three.vercel.app), the demo scan starts with labeled synthetic examples |
| **Use your own quota** | Paste a YouTube Data API v3 key in the interface, validate it, apply it, then run a live scan |
| **Public deployment** | Configure `YOUTUBE_API_KEY` or `GOOGLE_API_KEY` in Vercel so visitors do not need a key |
| **Run locally** | `npm install && npm run dev`, then open `http://localhost:3000` |

> **Key safety**: Browser keys stay in local storage and are sent only to the application API route for validation and scans. They are not written to telemetry. Never commit a YouTube key.

## The research signals

Views are the weakest part of the signal. Outlyr combines the evidence that separates a repeatable breakout from a lucky upload:

| Signal | What it tells you |
|---|---|
| **Channel-relative lift** | The core multiplier: video views divided by the channel median baseline. `2x` is meaningful, `5x` is strong, `10x` is exceptional |
| **Exact baselines** | Recent uploads segmented by Shorts versus long-form, with duration-aware comparable samples when enough evidence exists |
| **Proxy transparency** | Subscriber-based estimates are visibly labeled and capped with lower confidence when deep channel sampling is unavailable |
| **Momentum** | Views per hour inside the current result set, useful for spotting videos still compounding now |
| **Evidence confidence** | Baseline quality, sample size and video age are exposed instead of hidden behind a single opaque score |
| **Pattern radar** | Repeated topics and packaging mechanisms across independent videos, stronger evidence than one isolated hit |
| **Opportunity matrix** | Proven breakouts, emerging signals, competitive proof and watchlist-only videos separated visually |
| **Similar breakout references** | Nearby examples matched by shared topics, title mechanisms, format, channel scale and score quality |
| **Research brief export** | A localized Markdown brief with evidence, risks, packaging signals and an ethical adaptation plan |
| **Signal-aware enrichment** | Deep baselines prioritize promising small-channel lift instead of wasting quota on raw channel reach |

<details>
<summary><b>Full product surface</b></summary>

Advanced filters for channel size, multiplier, views, engagement, age, language, region, duration and format · fast and deep scan modes · quota-conscious server caching · breakout cards and dense analysis table · score decomposition · risk and evidence labels · adaptation guidance · watchlist in local storage · CSV and JSON export · localized number and relative date formatting · responsive fluid interface · privacy-first product telemetry · guided API key validation with actionable Google Cloud diagnostics

</details>

![Outlyr opportunity matrix and evidence analysis](docs/assets/outlyr-insights.png)

## Transparent scoring model

```text
multiplier = video views / channel median views
Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

Exact baselines use median views from comparable uploads. When enough baseline videos exist, Outlyr also computes a robust z score using median absolute deviation. Confidence reflects baseline quality, comparable sample size and video age.

Public YouTube data cannot expose retention, click-through rate, private traffic sources or revenue. Outlyr is a research ranking system, not a prediction engine.

## Privacy by architecture, not by promise

1. **No key collection**: YouTube keys are not written to telemetry or committed to the repository
2. **Consent-first telemetry**: aggregate visitors, pages and actions only after consent
3. **No sensitive query logging**: raw searches, video titles, channel names and watchlist contents are not collected
4. **Coarse geography only**: country or region only when the hosting platform supplies it, never precise location
5. **Local-first user state**: watchlist and browser keys remain in local storage
6. **Readable policy**: operational details live in the [telemetry wiki](https://github.com/aixisstudio/Outlyr/wiki/Telemetry)

## Documentation map

| Doc | Content |
|---|---|
| [Methodology](https://outlyr-three.vercel.app/methodology) | Baselines, confidence, robust statistics and honest limits |
| [Wiki](https://github.com/aixisstudio/Outlyr/wiki) | API key setup, telemetry operations, development and roadmap |
| [GitHub Pages](https://aixisstudio.github.io/Outlyr/) | Public product documentation and operational overview |
| [Issues](https://github.com/aixisstudio/Outlyr/issues) | Bugs, feature requests and ranking research experiments |
| [Discussions](https://github.com/aixisstudio/Outlyr/discussions) | Ideas, niche research questions and product feedback |

## Internationalization

The interface and README set are available in the same eight languages as Wiretap:

| Code | Language | README |
|---|---|---|
| `en` | English | [README.md](README.md) |
| `fr` | Français | [README.fr.md](README.fr.md) |
| `es` | Español | [README.es.md](README.es.md) |
| `de` | Deutsch | [README.de.md](README.de.md) |
| `ru` | Русский | [README.ru.md](README.ru.md) |
| `ja` | 日本語 | [README.ja.md](README.ja.md) |
| `pt-BR` | Português | [README.pt-BR.md](README.pt-BR.md) |
| `zh-CN` | 中文 | [README.zh-CN.md](README.zh-CN.md) |

Language resolution mirrors Wiretap behavior. A saved choice wins first, then an exact browser locale, then Portuguese and Chinese regional mapping, then a supported language prefix, then English. The preference is stored under the Outlyr-specific `outlyr_lang` key.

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

`POST /api/youtube-key` validates a key with a lightweight `videos.list` call and returns actionable diagnostics for incomplete format, rejected keys, disabled APIs, restrictions, quota exhaustion and network failures.

## Development

Node.js 24 recommended.

```bash
npm install
npm run dev
```

Verification:

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

The test suite covers scoring, filtering, pattern clustering, similar-video matching, baseline prioritization, research briefs, language detection, dictionary parity and interpolation integrity. CI runs the complete verification chain on pushes and pull requests.

## Architecture

```text
src/app                 Next.js routes and API endpoints
src/lib/scoring.ts      transparent statistical scoring
src/lib/patterns.ts     title signals, repeated patterns and similar videos
src/lib/i18n            locale dictionaries and language detection
src/lib/research-brief.ts
                        localized research brief generation
src/lib/server/youtube.ts
                        demo data, live ingestion, baselines and caching
src/lib/server/telemetry.ts
                        privacy-first aggregate telemetry storage
src/components/outlyr   product interface
src/components/ui       reusable Base UI and coss primitives
```

## Operations

1. Production Next.js application: [Vercel](https://outlyr-three.vercel.app)
2. Durable telemetry: Upstash Redis through Vercel Marketplace
3. Static documentation: GitHub Pages from `docs/`
4. Repository quality: CI, CodeQL, dependency review and Dependabot
5. Branch protection: pull requests and required checks on `main`

## Contribute

Issues for bugs, [Discussions](https://github.com/aixisstudio/Outlyr/discussions) for ideas. Research pull requests are welcome when they improve baseline precision, confidence calibration, pattern extraction, localization quality or ethical adaptation guidance. Keep the scoring transparent and do not add dark-pattern engagement hacks.

## License

MIT. See [LICENSE](LICENSE).

<div align="center">

**If Outlyr helps you, a star means a lot.**

[![Star History](https://api.star-history.com/svg?repos=aixisstudio/Outlyr&type=Date)](https://star-history.com/#aixisstudio/Outlyr&Date)

<sub>Built by [aiXis Studio](https://github.com/aixisstudio), creators of privacy-first and evidence-first software.</sub>

</div>
