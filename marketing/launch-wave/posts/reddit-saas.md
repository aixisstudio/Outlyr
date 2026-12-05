# How I am thinking about evidence quality in a creator research product

Channel: reddit
Audience: r/SaaS
Timing: Staggered over multiple weeks
Status: ready

I am building an open source creator research tool and running into an interesting SaaS analytics problem: users want one score, but one score can hide weak evidence.

The current approach:

1. exact baselines when enough comparable uploads exist
2. proxy baselines visibly labeled when deep sampling is unavailable
3. lower confidence caps for proxy evidence
4. score decomposition instead of a single opaque number
5. repeated pattern evidence separated from isolated hits

I would be interested in how other SaaS builders expose uncertainty without making the product feel complicated.

Disclosure: I built this project.

Primary link: https://outlyr-three.vercel.app?utm_source=reddit&utm_medium=social&utm_campaign=outlyr_launch_wave&utm_content=reddit_saas

Repository: https://github.com/aixisstudio/Outlyr

Compliance notes: Respect the community frequency limits. This is a discussion post, not a launch dump.
