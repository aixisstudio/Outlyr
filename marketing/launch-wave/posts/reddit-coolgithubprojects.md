# Outlyr: open source YouTube outlier research with transparent scoring

Channel: reddit
Audience: r/coolgithubprojects
Timing: Staggered over multiple weeks
Status: ready

Repository: https://github.com/aixisstudio/Outlyr

Outlyr finds YouTube videos that beat their own channel baseline instead of ranking only by raw views.

The interesting implementation parts:

1. median channel baselines segmented by format when evidence exists
2. robust z scores using median absolute deviation
3. proxy baselines visibly capped when deep evidence is unavailable
4. repeated packaging pattern extraction
5. localized research brief generation
6. privacy-first aggregate telemetry
7. eight language interface and README coverage

It is a Next.js and TypeScript app with CI, CodeQL, dependency review and tests around scoring, filtering, patterns, i18n and telemetry.

Demo mode works without a key. I am looking for technical feedback on the baseline and confidence design.

Disclosure: I built this project.

Primary link: https://outlyr-three.vercel.app?utm_source=reddit&utm_medium=social&utm_campaign=outlyr_launch_wave&utm_content=reddit_coolgithubprojects

Repository: https://github.com/aixisstudio/Outlyr

Compliance notes: Wait at least several days after any other Reddit post. Make the copy technical, not promotional.
