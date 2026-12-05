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
}: {
  video: VideoAnalysis | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  saved: boolean;
  onToggleSave: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  if (!video) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetPopup side="right" className="sm:max-w-2xl">
        <SheetHeader>
          <div className="flex items-center gap-2 pr-8">
            <ScoreBadge score={video.metrics.outlyrScore} />
            <Badge variant={video.baseline.kind === "channel-median" ? "success" : "warning"}>
              {video.baseline.kind === "channel-median" ? "median baseline" : "estimated baseline"}
            </Badge>
            <Badge variant="outline">{video.format}</Badge>
          </div>
          <SheetTitle className="pt-2 text-2xl leading-tight">{video.title}</SheetTitle>
          <SheetDescription>
            {video.channel.title} · {compactNumber(video.channel.subscriberCount)} subscribers · {ageLabel(video.metrics.ageDays)}
          </SheetDescription>
        </SheetHeader>

        <SheetPanel className="space-y-7">
          <VideoThumbnail video={video} priority />

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <DetailMetric label="Multiplier" value={multiplier(video.metrics.multiplier)} detail="vs channel median" />
            <DetailMetric label="Views" value={compactNumber(video.views)} detail={duration(video.durationSeconds)} />
            <DetailMetric label="Velocity" value={compactNumber(Math.round(video.metrics.viewsPerHour))} detail="views per hour" />
            <DetailMetric label="Engagement" value={percent(video.metrics.engagementRate)} detail="likes plus comments" />
          </div>

          <section className="rounded-2xl border border-white/8 bg-white/[0.03] p-4">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 font-heading font-bold">
                  <Gauge className="size-4 text-primary" />
                  Outlyr score
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">Weighted for copyable evidence, not raw reach.</p>
              </div>
              <ConfidenceMeter value={video.metrics.confidence} />
            </div>
            <ScoreBreakdown video={video} />
          </section>

          <section className="grid gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-micro text-muted-foreground"><ShieldCheck className="size-3.5" /> baseline</div>
              <p className="mt-2 font-mono font-semibold">{compactNumber(video.baseline.medianViews)}</p>
              <p className="mt-1 text-xs text-muted-foreground">median views</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-micro text-muted-foreground"><TrendingUp className="size-3.5" /> z score</div>
              <p className="mt-2 font-mono font-semibold">{video.metrics.robustZ === null ? "n/a" : video.metrics.robustZ.toFixed(1)}</p>
              <p className="mt-1 text-xs text-muted-foreground">robust evidence</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-micro text-muted-foreground"><Users className="size-3.5" /> sample</div>
              <p className="mt-2 font-mono font-semibold">{video.baseline.comparableSampleSize}</p>
              <p className="mt-1 text-xs text-muted-foreground">comparable uploads</p>
            </div>
          </section>

          <InsightList title="Why it is breaking out" items={video.evidence} tone="signal" />
          <InsightList title="Evidence risks" items={video.risks} tone="muted" />

          <section>
            <h3 className="text-micro mb-3 text-muted-foreground">Packaging decoder</h3>
            <div className="flex flex-wrap gap-2">
              {video.titleSignals.length > 0 ? (
                video.titleSignals.map((signal) => <Badge key={signal} variant="secondary">{signal}</Badge>)
              ) : (
                <Badge variant="outline">no dominant title pattern</Badge>
              )}
              {video.topics.slice(0, 4).map((topic) => <Badge key={topic} variant="outline">{topic}</Badge>)}
            </div>
          </section>

          <InsightList title="Copy the mechanism, not the video" items={video.adaptation} tone="mint" />

          <section className="rounded-2xl border border-primary/20 bg-primary/8 p-4">
            <h3 className="flex items-center gap-2 font-heading font-bold text-primary">
              <Eye className="size-4" />
              Research protocol
            </h3>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-foreground/86">
              <li>1. Watch the first 30 seconds and write the visible promise.</li>
              <li>2. Screenshot the thumbnail before reading the title again.</li>
              <li>3. Map the payoff, proof and tension in one sentence each.</li>
              <li>4. Rebuild those mechanics around your own audience and proof assets.</li>
            </ol>
          </section>

          <div className="flex flex-wrap gap-2 border-t border-white/8 pt-5">
            <a href={video.url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "default" })}>
              Open source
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
              {copied ? "Copied" : "Copy reference"}
            </Button>
            <Button variant="secondary" onClick={onToggleSave}>
              {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
              {saved ? "Saved" : "Save"}
            </Button>
          </div>

          <p className="pb-2 text-xs leading-5 text-muted-foreground">
            Public metrics only. Outlyr estimates relative performance and does not access private retention, click through rate or revenue data. Video ID {video.id}. Baseline updated {wholeNumber(video.baseline.medianViews)} median views.
          </p>
        </SheetPanel>
      </SheetPopup>
    </Sheet>
  );
}
