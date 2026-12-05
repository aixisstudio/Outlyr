"use client";

import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Gauge,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { VideoAnalysis } from "@/lib/types";
import {
  ageLabel,
  compactNumber,
  duration,
  multiplier,
  percent,
  wholeNumber,
} from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPanel,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/sheet";
import { ScoreBadge, ConfidenceMeter } from "@/components/outlyr/score-badge";
import { ScoreBreakdown } from "@/components/outlyr/score-breakdown";
import { VideoThumbnail } from "@/components/outlyr/video-thumbnail";
import { useT } from "@/components/outlyr/i18n/provider";
import { localizeAdaptation, localizeEvidence } from "@/lib/i18n/insights";
import { findSimilarVideos } from "@/lib/patterns";
import { buildResearchBrief } from "@/lib/research-brief";
import { downloadTextFile } from "@/lib/export";
import { trackTelemetry } from "@/lib/telemetry/client";

function DetailMetric({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.035] p-3">
      <p className="text-micro text-muted-foreground">{label}</p>
      <p className="mt-2 font-mono text-lg font-semibold tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
    </div>
  );
}

function InsightList({
  title,
  items,
  tone,
}: {
  title: string;
  items: string[];
  tone: "signal" | "muted" | "mint";
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className="text-micro mb-3 text-muted-foreground">{title}</h3>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item} className="flex gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-sm leading-6">
            <span
              className={
                tone === "signal"
                  ? "mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                  : tone === "mint"
                    ? "mt-2 size-1.5 shrink-0 rounded-full bg-mint"
                    : "mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground"
              }
            />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function VideoDetailSheet({
  video,
  open,
  onOpenChange,
  saved,
  onToggleSave,
  allVideos = [],
  onSelectVideo,
}: {
  video: VideoAnalysis | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  saved: boolean;
  onToggleSave: () => void;
  allVideos?: VideoAnalysis[];
  onSelectVideo?: (video: VideoAnalysis) => void;
}) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  if (!video) return null;
  const similarVideos = findSimilarVideos(video, allVideos, 3);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup side="right" className="sm:max-w-2xl">
        <SheetHeader>
          <div className="flex items-center gap-2 pr-8">
            <ScoreBadge score={video.metrics.outlyrScore} />
            <Badge variant={video.baseline.kind === "channel-median" ? "success" : "warning"}>
              {video.baseline.kind === "channel-median" ? t("median baseline") : t("estimated baseline")}
            </Badge>
            <Badge variant="outline">{t(video.format)}</Badge>
          </div>
          <SheetTitle className="pt-2 text-2xl leading-tight">{video.title}</SheetTitle>
          <SheetDescription>
            {video.channel.title} · {t("{count} subscribers", { count: compactNumber(video.channel.subscriberCount) })} · {ageLabel(video.metrics.ageDays)}
          </SheetDescription>
        </SheetHeader>

        <SheetPanel className="space-y-7">
          <VideoThumbnail video={video} priority />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <DetailMetric label={t("Multiplier")} value={multiplier(video.metrics.multiplier)} detail={t("vs channel median")} />
            <DetailMetric label={t("Views")} value={compactNumber(video.views)} detail={duration(video.durationSeconds)} />
            <DetailMetric label={t("Velocity")} value={compactNumber(Math.round(video.metrics.viewsPerHour))} detail={t("views per hour")} />
            <DetailMetric label={t("Engagement")} value={percent(video.metrics.engagementRate)} detail={t("likes plus comments")} />
          </div>

          <section className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-heading font-bold">
                  <Gauge className="size-4 text-primary" />
                  {t("Outlyr score")}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">{t("Weighted for copyable evidence, not raw reach.")}</p>
              </div>
              <ConfidenceMeter value={video.metrics.confidence} />
            </div>
            <ScoreBreakdown video={video} />
          </section>

          <section className="grid gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-micro text-muted-foreground"><ShieldCheck className="size-3.5" /> {t("baseline")}</div>
              <p className="mt-2 font-mono font-semibold">{compactNumber(video.baseline.medianViews)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("median views")}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-micro text-muted-foreground"><TrendingUp className="size-3.5" /> {t("z score")}</div>
              <p className="mt-2 font-mono font-semibold">{video.metrics.robustZ === null ? "n/a" : video.metrics.robustZ.toFixed(1)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("robust evidence")}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-micro text-muted-foreground"><Users className="size-3.5" /> {t("sample")}</div>
              <p className="mt-2 font-mono font-semibold">{video.baseline.comparableSampleSize}</p>
              <p className="mt-1 text-xs text-muted-foreground">{t("comparable uploads")}</p>
            </div>
          </section>

          <InsightList title={t("Why it is breaking out")} items={video.evidence.map((item) => localizeEvidence(item, video.metrics.multiplier, t))} tone="signal" />
          <InsightList title={t("Evidence risks")} items={video.risks.map((item) => t(item))} tone="muted" />

          <section>
            <h3 className="text-micro mb-3 text-muted-foreground">{t("Packaging decoder")}</h3>
            <div className="flex flex-wrap gap-2">
              {video.titleSignals.length > 0 ? (
                video.titleSignals.map((signal) => <Badge key={signal} variant="secondary">{t(signal)}</Badge>)
              ) : (
                <Badge variant="outline">{t("no dominant title pattern")}</Badge>
              )}
              {video.topics.slice(0, 4).map((topic) => <Badge key={topic} variant="outline">{t(topic)}</Badge>)}
            </div>
          </section>

          {similarVideos.length > 0 && (
            <section>
              <h3 className="text-micro mb-3 text-muted-foreground">{t("Similar breakout references")}</h3>
              <div className="grid gap-2">
                {similarVideos.map((match) => (
                  <button
                    key={match.video.id}
                    type="button"
                    onClick={() => onSelectVideo?.(match.video)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-left transition-colors hover:border-primary/30"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{match.video.title}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {t("{count} shared mechanisms", { count: match.sharedSignals.length + match.sharedTopics.length })} · {multiplier(match.video.metrics.multiplier)}
                      </span>
                    </span>
                    <ScoreBadge score={match.video.metrics.outlyrScore} />
                  </button>
                ))}
              </div>
            </section>
          )}

          <InsightList title={t("Copy the mechanism, not the video")} items={video.adaptation.map((item) => localizeAdaptation(item, t))} tone="mint" />

          <section className="rounded-2xl border border-primary/20 bg-primary/8 p-4">
            <h3 className="flex items-center gap-2 font-heading font-bold text-primary">
              <Eye className="size-4" />
              {t("Research protocol")}
            </h3>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-foreground/86">
              <li>{t("1. Watch the first 30 seconds and write the visible promise.")}</li>
              <li>{t("2. Screenshot the thumbnail before reading the title again.")}</li>
              <li>{t("3. Map the payoff, proof and tension in one sentence each.")}</li>
              <li>{t("4. Rebuild those mechanics around your own audience and proof assets.")}</li>
            </ol>
          </section>

          <div className="flex flex-wrap gap-2 border-t border-white/8 pt-5">
            <a href={video.url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "default" })}>
              {t("Watch source")}
              <ExternalLink />
            </a>
            <Button
              variant="outline"
              onClick={() => {
                void navigator.clipboard?.writeText(`${video.title}\n${video.url}`);
                setCopied(true);
              }}
            >
              {copied ? <Check className="text-mint" /> : <Copy />}
              {copied ? t("Copied") : t("Copy reference")}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                downloadTextFile(`outlyr-brief-${video.id}.md`, buildResearchBrief(video, t), "text/markdown;charset=utf-8");
                trackTelemetry("export_brief", { format: video.format, baseline: video.baseline.kind });
              }}
            >
              <Copy />
              {t("Export brief")}
            </Button>
            <Button variant="secondary" onClick={onToggleSave}>
              {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
              {saved ? t("Saved") : t("Save")}
            </Button>
          </div>

          <p className="pb-2 text-xs leading-5 text-muted-foreground">
            {t("Public metrics only. Outlyr estimates relative performance and does not access private retention, click through rate or revenue data. Video ID {id}. Baseline updated {median} median views.", { id: video.id, median: wholeNumber(video.baseline.medianViews) })}
          </p>
        </SheetPanel>
      </SheetPopup>
    </Sheet>
  );
}
