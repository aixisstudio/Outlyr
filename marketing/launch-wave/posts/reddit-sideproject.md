# I built an open source tool that finds YouTube breakouts relative to channel size

Channel: reddit
Audience: r/SideProject
Timing: Staggered over multiple weeks
Status: ready

I kept running into the same problem while researching YouTube packaging: raw view counts are almost meaningless without channel context.

1,000,000 views on a huge channel can be normal distribution. 80,000 views on a 12K subscriber channel can be a serious breakout.

So I built Outlyr, an open source research tool that ranks videos by channel-relative lift. It combines lift, momentum, engagement, recency and audience leverage, but exposes the scoring instead of hiding it.

What is included:

1. exact baselines when channel sampling is available
2. clearly labeled proxy baselines when it is not
3. confidence labels
4. repeated title and topic pattern detection
5. similar breakout references
6. localized research brief exports
7. demo mode without any API key

Live scans can use your own YouTube Data API key. The project is MIT licensed and the methodology is public.

I would especially like feedback on the confidence model and whether the baseline explanations make sense to creators.

Disclosure: I built this project.

Primary link: https://outlyr-three.vercel.app?utm_source=reddit&utm_medium=social&utm_campaign=outlyr_launch_wave&utm_content=reddit_sideproject

Repository: https://github.com/aixisstudio/Outlyr

Compliance notes: Post once. This is the best initial Reddit launch community.
