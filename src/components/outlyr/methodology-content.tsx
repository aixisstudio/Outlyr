"use client";

import Link from "next/link";
import { ArrowLeft, Gauge, Radar, ShieldCheck, TrendingUp } from "lucide-react";
import { OutlyrLogo } from "@/components/outlyr/logo";
import { LanguageSwitcher } from "@/components/outlyr/language-switcher";
import { useT } from "@/components/outlyr/i18n/provider";

const principles = [
  { icon: Gauge, title: "Relative lift before raw reach", body: "A million views can be ordinary on a huge channel. Outlyr compares each video with the channel's own median recent uploads, so a breakout on a small channel can rank beside a breakout on a large one." },
  { icon: TrendingUp, title: "Momentum catches what is happening now", body: "Views per hour is normalized inside the result set. It never replaces relative lift, it only helps surface videos still compounding while you research them." },
  { icon: ShieldCheck, title: "Confidence is visible", body: "Exact baselines use comparable uploads. Subscriber proxy baselines are clearly marked and receive lower confidence because public subscriber count is a weaker predictor of expected views." },
  { icon: Radar, title: "Patterns beat isolated hits", body: "The radar groups repeated topics, title mechanisms and small channel breakouts. Several independent hits using the same mechanism are stronger evidence than one lucky upload." },
] as const;

export function MethodologyContent() {
  const { t } = useT();
  return (
    <div className="outlyr-shell-bg min-h-screen">
      <div className="outlyr-grid pointer-events-none fixed inset-x-0 top-0 h-96" />
      <header className="sticky top-0 z-40 border-b border-white/8 bg-background/78 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label={t("Outlyr home")}><OutlyrLogo /></Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link href="/" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground">
              <ArrowLeft className="size-4" /> <span className="hidden sm:inline">{t("Back to scanner")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <section className="max-w-3xl">
          <p className="text-micro text-primary">{t("Methodology")}</p>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-[-0.04em] sm:text-6xl">
            {t("A transparent scoring model for copyable YouTube evidence.")}
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            {t("Outlyr is built to answer one research question: did this specific video beat the audience baseline that the channel normally carries, and is the evidence strong enough to study?")}
          </p>
        </section>

        <section className="mt-12 grid gap-4 md:grid-cols-2">
          {principles.map((item) => (
            <article key={item.title} className="panel-line rounded-2xl border bg-card/82 p-6">
              <item.icon className="size-5 text-primary" />
              <h2 className="mt-4 font-heading text-xl font-bold">{t(item.title)}</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{t(item.body)}</p>
            </article>
          ))}
        </section>

        <section className="panel-line mt-10 rounded-3xl border bg-card/82 p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-bold">{t("The score")}</h2>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-5">
              <div className="rounded-2xl border border-primary/20 bg-primary/8 p-5 font-mono text-sm leading-7 text-primary">
                multiplier = video views ÷ channel median views<br />
                Outlyr score = 45% lift + 20% momentum + 15% engagement + 10% recency + 10% audience leverage
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  ["Exact baseline", "Recent uploads are segmented by format. Shorts are compared with Shorts and long videos with long videos. When enough examples exist, durations within half to double the target length are preferred."],
                  ["Proxy baseline", "When a channel cannot be sampled deeply, expected reach is estimated from subscriber count and format. It is capped at lower confidence and labeled in the interface."],
                  ["Robust statistics", "Median and median absolute deviation resist distortion from previous hits. When enough baseline videos exist, Outlyr also calculates a robust z score."],
                  ["Honest limits", "Public data cannot reveal retention, click through rate, traffic source or revenue. Outlyr is a research ranking system, not a prediction engine."],
                ].map(([title, body]) => (
                  <div key={title} className="rounded-xl border border-white/8 p-4">
                    <h3 className="font-medium">{t(title)}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{t(body)}</p>
                  </div>
                ))}
              </div>
            </div>
            <aside className="rounded-2xl border border-white/8 bg-black/18 p-5">
              <h3 className="font-heading font-bold">{t("Reading guide")}</h3>
              <dl className="mt-4 space-y-4 text-sm">
                <div><dt className="font-mono text-primary">2x</dt><dd className="mt-1 text-muted-foreground">{t("Meaningful relative overperformance.")}</dd></div>
                <div><dt className="font-mono text-primary">5x</dt><dd className="mt-1 text-muted-foreground">{t("Strong breakout worth packaging analysis.")}</dd></div>
                <div><dt className="font-mono text-primary">10x+</dt><dd className="mt-1 text-muted-foreground">{t("Exceptional channel relative outlier.")}</dd></div>
                <div><dt className="font-mono text-mint">80%+</dt><dd className="mt-1 text-muted-foreground">{t("Usually a channel median with a useful comparable sample.")}</dd></div>
              </dl>
            </aside>
          </div>
        </section>

        <section className="mt-10 rounded-3xl border border-white/8 bg-card/70 p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-bold">{t("Ethical use")}</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
            {t("Copy the mechanism, never the video. Use outliers to understand promise structure, proof design, pacing, title tension and thumbnail hierarchy. Then rebuild those mechanics around your own expertise, audience and evidence.")}
          </p>
        </section>
      </main>
    </div>
  );
}
