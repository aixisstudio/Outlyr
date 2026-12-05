"use client";

import { ArrowRight, Radar } from "lucide-react";
import type { VideoAnalysis } from "@/lib/types";
import { clusterPatterns } from "@/lib/patterns";
import { multiplier } from "@/lib/format";
import { useT } from "@/components/outlyr/i18n/provider";

export function PatternRadar({
  videos,
  onSelectVideo,
}: {
  videos: VideoAnalysis[];
  onSelectVideo: (video: VideoAnalysis) => void;
}) {
  const { t } = useT();
  const clusters = clusterPatterns(videos);
  if (clusters.length === 0) return null;

  return (
    <section className="panel-line overflow-hidden rounded-2xl border bg-card/82">
      <div className="flex flex-col gap-2 border-b border-white/8 px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Radar className="size-4 text-primary" />
            <h2 className="font-heading text-lg font-bold">{t("Pattern radar")}</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("Repeated mechanisms are stronger evidence than one lucky upload.")}
          </p>
        </div>
        <p className="font-mono text-xs text-muted-foreground">{t("{count} active clusters", { count: clusters.length })}</p>
      </div>
      <div className="grid gap-px bg-white/8 md:grid-cols-2 xl:grid-cols-3">
        {clusters.map((cluster) => (
          <article key={cluster.label} className="bg-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-medium capitalize">{t(cluster.label)}</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("{count} matching videos · avg {multiplier}", { count: cluster.count, multiplier: multiplier(cluster.averageMultiplier) })}
                </p>
              </div>
              <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                {Math.round(cluster.averageScore)}
              </span>
            </div>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                className="h-full rounded-full bg-gradient-to-r from-primary to-mint"
                style={{ width: `${Math.min(100, cluster.averageScore)}%` }}
              />
            </div>
            <div className="mt-4 space-y-2">
              {cluster.examples.slice(0, 2).map((title) => {
                const video = videos.find((item) => item.title === title);
                if (!video) return null;
                return (
                  <button
                    key={title}
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className="group flex w-full items-center justify-between gap-3 rounded-lg border border-white/6 bg-white/[0.025] px-3 py-2 text-left text-xs leading-5 text-muted-foreground transition-colors hover:border-primary/30 hover:text-foreground"
                  >
                    <span className="line-clamp-1">{title}</span>
                    <ArrowRight className="size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
