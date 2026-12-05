"use client";

import type { VideoAnalysis } from "@/lib/types";
import { compactNumber, multiplier } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useT } from "@/components/outlyr/i18n/provider";

function yPosition(value: number): number {
  const compressed = Math.log2(Math.max(0.25, value) + 1);
  const max = Math.log2(31);
  return Math.max(4, Math.min(96, (compressed / max) * 100));
}

function quadrant(video: VideoAnalysis): "prime" | "competitive" | "emerging" | "watch" {
  const highLift = video.metrics.multiplier >= 3;
  const highConfidence = video.metrics.confidence >= 65;
  if (highLift && highConfidence) return "prime";
  if (highLift) return "emerging";
  if (highConfidence) return "competitive";
  return "watch";
}

export function OpportunityMatrix({
  videos,
  onSelectVideo,
}: {
  videos: VideoAnalysis[];
  onSelectVideo: (video: VideoAnalysis) => void;
}) {
  const { t } = useT();
  const plotted = videos.slice(0, 30);
  const counts = plotted.reduce<Record<string, number>>((acc, video) => {
    acc[quadrant(video)] = (acc[quadrant(video)] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <section className="panel-line rounded-2xl border bg-card/82 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold">{t("Opportunity matrix")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Separate proven breakouts from temporary hype before copying a mechanism.")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>{t("prime")} · {counts.prime ?? 0}</span>
          <span>{t("emerging")} · {counts.emerging ?? 0}</span>
          <span>{t("competitive")} · {counts.competitive ?? 0}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div className="relative h-80 min-w-0 w-full overflow-hidden rounded-2xl border border-white/8 bg-black/18">
          <div className="absolute inset-y-0 left-[65%] w-px bg-white/10" />
          <div className="absolute inset-x-0 top-[42%] h-px bg-white/10" />
          <span className="absolute right-3 top-3 rounded-full bg-mint/10 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-mint">{t("proven breakouts")}</span>
          <span className="absolute left-3 top-3 rounded-full bg-primary/10 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-primary">{t("emerging signals")}</span>
          <span className="absolute bottom-3 right-3 rounded-full bg-white/6 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{t("competitive proof")}</span>
          <span className="absolute bottom-3 left-3 rounded-full bg-white/6 px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{t("watchlist only")}</span>
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">{t("confidence")}</span>
          <span className="absolute left-2 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] uppercase tracking-[0.16em] text-muted-foreground/70">{t("channel lift")}</span>

          {plotted.map((video) => {
            const left = Math.max(5, Math.min(95, video.metrics.confidence));
            const top = 100 - yPosition(video.metrics.multiplier);
            const prime = quadrant(video) === "prime";
            return (
              <button
                key={video.id}
                type="button"
                aria-label={t("Analyze {title}", { title: video.title })}
                title={`${video.title} · ${multiplier(video.metrics.multiplier)} · ${Math.round(video.metrics.confidence)}%`}
                onClick={() => onSelectVideo(video)}
                className={cn(
                  "group absolute z-10 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-transform hover:scale-150 focus-visible:scale-150 focus-visible:outline-none",
                  prime
                    ? "border-mint/80 bg-mint shadow-[0_0_16px_rgba(89,229,177,0.45)]"
                    : video.format === "short"
                      ? "border-primary/80 bg-primary"
                      : "border-foreground/60 bg-foreground/70",
                )}
                style={{ left: `${left}%`, top: `${top}%` }}
              />
            );
          })}
        </div>

        <div className="min-w-0 w-full space-y-2">
          {plotted
            .filter((video) => quadrant(video) === "prime")
            .slice(0, 4)
            .map((video) => (
              <button
                key={video.id}
                type="button"
                onClick={() => onSelectVideo(video)}
                className="w-full min-w-0 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-left transition-colors hover:border-mint/30"
              >
                <span className="block truncate text-sm font-medium">{video.title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {multiplier(video.metrics.multiplier)} · {Math.round(video.metrics.confidence)}% · {compactNumber(video.views)} {t("views")}
                </span>
              </button>
            ))}
          {plotted.filter((video) => quadrant(video) === "prime").length === 0 && (
            <p className="rounded-xl border border-white/8 p-3 text-sm leading-6 text-muted-foreground">
              {t("No high-confidence breakout is visible in this slice yet. Widen the scan window or lower evidence filters.")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
