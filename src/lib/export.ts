import type { VideoAnalysis } from "@/lib/types";
import { csvEscape } from "@/lib/format";

export function videosToCsv(videos: VideoAnalysis[]): string {
  const headers = [
    "title",
    "url",
    "channel",
    "subscribers",
    "format",
    "published_at",
    "duration_seconds",
    "views",
    "likes",
    "comments",
    "multiplier",
    "views_per_hour",
    "engagement_rate",
    "outlyr_score",
    "confidence",
    "baseline_kind",
    "baseline_median_views",
  ];
  const rows = videos.map((video) => [
    video.title,
    video.url,
    video.channel.title,
    video.channel.subscriberCount,
    video.format,
    video.publishedAt,
    video.durationSeconds,
    video.views,
    video.likes,
    video.comments,
    video.metrics.multiplier,
    video.metrics.viewsPerHour,
    video.metrics.engagementRate,
    video.metrics.outlyrScore,
    video.metrics.confidence,
    video.baseline.kind,
    video.baseline.medianViews,
  ]);
  return [headers, ...rows]
    .map((row) => row.map(csvEscape).join(","))
    .join("\n");
}

export function downloadTextFile(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
