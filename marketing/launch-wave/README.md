# Outlyr viral launch wave

This directory contains a channel-specific launch system for Outlyr. It intentionally avoids copy-paste mass posting. The campaign uses 63 distinct publication assets, then staggers them so each community receives a useful angle rather than repeated promotion.

## Non-negotiable distribution principles

1. No vote manipulation, no friend upvotes, no coordinated inauthentic behavior.
2. No mass-posting repetitive Reddit content. Reddit copy must be tailored, disclosed and staggered.
3. Hacker News must be manual because the current guidelines explicitly prohibit automated posting and generated text.
4. DEV articles must be substantial educational content and include AI assistance disclosure.
5. Directory submissions must use accurate categories. Do not call Outlyr an AI product if the listing requires AI-specific functionality.
6. Every link uses UTM campaign metadata so the privacy-first telemetry can attribute broad channels without collecting sensitive query content.

## Canonical links

1. App: https://outlyr-three.vercel.app
2. Repository: https://github.com/aixisstudio/Outlyr
3. Documentation: https://aixisstudio.github.io/Outlyr/
4. Methodology: https://outlyr-three.vercel.app/methodology

## Immediate wave

1. LinkedIn aiXis company page launch post.
2. GitHub Discussions launch discussion.
3. Reddit r/SideProject tailored launch post if the account is eligible.
4. DEV educational article about channel-relative baselines if editorial quality is strong enough.
5. AlternativeTo submission if account verification can be completed.
6. Hacker News remains manual only.

## Asset counts

1. community: 8
2. dev: 4
3. directory: 10
4. github: 8
5. hn: 1
6. linkedin: 12
7. reddit: 10
8. x: 10

Total distinct publication assets: 63

## Measurement

Use campaign value `outlyr_launch_wave`. The app telemetry now accepts explicit UTM parameters as categorical metadata. It does not store raw search queries.

## Files

1. `campaign-index.json`, structured source data
2. `distribution-matrix.csv`, operational tracker
3. `posts/`, one Markdown file per publication asset
4. `assets/`, visual assets used for social posts and articles

## Execution status after the first wave

- live: 44
- scheduled: 1
- submitted: 1
- manual: 1
- ready: 17
- blocked: 13
- removed: 1
- skipped: 4

Important counting note: the original kit contains 63 distinct publication assets. Additional public GitHub release and roadmap artifacts were appended during execution. They are useful public surfaces, but they should not be confused with independent external community publications.
