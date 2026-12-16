# Why raw YouTube views mislead creator research, and how to compute channel-relative lift

Channel: dev
Audience: Tutorial plus build story
Timing: One article per week
Status: ready

Raw view counts feel objective. They are not useless, but they answer the wrong research question.

A million views on a very large channel may sit inside the expected distribution. Eighty thousand views on a small channel may be an exceptional breakout. If the goal is to learn something reusable about packaging, the second example often deserves more attention.

## The baseline idea

The core calculation is simple:

```ts
multiplier = videoViews / channelMedianViews
```

The implementation details are not simple. A channel may mix Shorts and long-form videos. A new upload may still be compounding. A channel median can be distorted if the sample includes unusual formats or too few comparable uploads.

A practical system needs three ingredients:

1. comparable upload selection
2. robust central tendency
3. visible confidence

## Comparable upload selection

The strongest baseline uses recent uploads that resemble the candidate video. At minimum, separate Shorts from long-form content. Duration-aware comparison is better when enough examples exist.

If the evidence is thin, do not pretend otherwise. A subscriber-count proxy can still provide directional evidence, but it should be labeled as a proxy and capped below exact baseline confidence.

## Robust statistics

Mean views are fragile in creator data because one viral upload can dominate the sample. A median is usually a better baseline. When enough samples exist, median absolute deviation can support a robust z score without letting one extreme upload rewrite the entire scale.

```ts
const median = sorted[Math.floor(sorted.length / 2)]
const deviations = sorted.map((value) => Math.abs(value - median))
const mad = medianOf(deviations)
```

The point is not mathematical theater. The point is reducing false confidence in noisy public data.

## Composite ranking

Once relative lift exists, it can be combined with momentum, engagement, recency and audience leverage. The exact weights are a product decision. What matters is that users can inspect them.

```text
45% lift + 20% momentum + 15% engagement + 10% recency + 10% leverage
```

Public YouTube data cannot expose retention, click-through rate or revenue. A responsible tool should rank research candidates, not claim to predict outcomes.

## What I built

I implemented this model in Outlyr, an open source YouTube outlier research application. The demo runs without a key, and live scans can use a personal YouTube Data API key. The methodology and scoring are public.

Repository: https://github.com/aixisstudio/Outlyr

If you build creator tools, the main lesson is broader than YouTube: absolute numbers are easy to rank, but baseline-relative evidence is often what changes decisions.

Disclosure: I built Outlyr. This article was drafted with AI assistance and checked for technical accuracy.

Primary link: https://outlyr-three.vercel.app?utm_source=devto&utm_medium=article&utm_campaign=outlyr_launch_wave&utm_content=dev_relative-baselines

Repository: https://github.com/aixisstudio/Outlyr

Compliance notes: Publish as substantial educational content. AI assistance disclosure is included. Do not publish thin promotional copies.
