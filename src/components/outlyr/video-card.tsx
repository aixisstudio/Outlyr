"use client";

import {
  Bookmark,
  BookmarkCheck,
  ChartNoAxesColumn,
  Clock,
  ExternalLink,
  Eye,
  Flame,
  Users,
} from "lucide-react";
import type { VideoAnalysis } from "@/lib/types";
import { ageLabel, compactNumber, multiplier, percent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScoreBadge } from "@/components/outlyr/score-badge";
import { VideoThumbnail } from "@/components/outlyr/video-thumbnail";
import { useT } from "@/components/outlyr/i18n/provider";
import { localizeEvidence } from "@/lib/i18n/insights";

function Metric({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: typeof Eye;
  label: string;
  value: string;
  tone?: "signal" | "mint";
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.035] px-2.5 py-2">
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        <Icon className={cn("size-3", tone === "signal" && "text-primary", tone === "mint" && "text-mint")} />
        {label}
      </div>
      <div className="mt-1 font-mono text-sm font-semibold tabular-nums">{value}</div>
    </div>
  );
}

export function VideoCard({
  video,
  selected,
  saved,
  onSelect,
  onToggleSave,
  priority = false,
}: {
  video: VideoAnalysis;
  selected: boolean;
  saved: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
  priority?: boolean;
}) {
  const { t } = useT();
  return (
    <article
      className={cn(
        "group panel-line relative cursor-pointer overflow-hidden rounded-2xl border bg-card/82 p-3 transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-primary/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected && "border-primary/50 ring-1 ring-primary/30",
      )}
    >
      <button
        type="button"
        aria-label={t("Analyze {title}", { title: video.title })}
        onClick={onSelect}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div className="relative">
        <VideoThumbnail video={video} priority={priority} />
        <ScoreBadge score={video.metrics.outlyrScore} className="absolute right-2 top-2 shadow-lg" />
      </div>

      <div className="px-1 pb-1 pt-4">
        <div className="flex min-h-14 items-start justify-between gap-3">
          <h3 className="line-clamp-2 font-heading text-base font-bold leading-snug tracking-tight">
            {video.title}
          </h3>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="max-w-44 truncate font-medium text-foreground/78">{video.channel.title}</span>
          <span aria-hidden>·</span>
          <span>{t("{count} subs", { count: compactNumber(video.channel.subscriberCount) })}</span>
          <span aria-hidden>·</span>
          <span>{ageLabel(video.metrics.ageDays)}</span>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          <Metric icon={Flame} label={t("Multi")} value={multiplier(video.metrics.multiplier)} tone="signal" />
          <Metric icon={Eye} label={t("Views")} value={compactNumber(video.views)} />
          <Metric icon={Clock} label={t("VPH")} value={compactNumber(Math.round(video.metrics.viewsPerHour))} />
          <Metric icon={Users} label={t("Engage")} value={percent(video.metrics.engagementRate)} tone="mint" />
        </div>

        <div className="mt-3 flex min-h-6 flex-wrap gap-1.5">
          {video.evidence.slice(0, 2).map((item) => (
            <Badge key={item} variant="secondary" size="sm" className="max-w-full truncate font-normal">
              {localizeEvidence(item, video.metrics.multiplier, t)}
            </Badge>
          ))}
          {video.baseline.kind === "subscriber-proxy" && (
            <Badge variant="warning" size="sm">{t("estimated")}</Badge>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <ChartNoAxesColumn className="size-3.5" />
            {t("Decode packaging")}
          </span>
          <div className="relative z-20 flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={saved ? t("Remove from watchlist") : t("Save to watchlist")}
              onClick={(event) => {
                event.stopPropagation();
                onToggleSave();
              }}
            >
              {saved ? <BookmarkCheck className="text-primary" /> : <Bookmark />}
            </Button>
            <a
              href={video.url}
              target="_blank"
              rel="noreferrer"
              aria-label={t("Open on YouTube")}
              className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/6 hover:text-foreground"
              onClick={(event) => event.stopPropagation()}
            >
              <ExternalLink className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
