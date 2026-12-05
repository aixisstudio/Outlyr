import type { SearchFilters, SortKey, VideoAnalysis } from "@/lib/types";

export const DEFAULT_FILTERS: SearchFilters = {
  query: "creator systems",
  format: "all",
  subscriberMin: 100,
  subscriberMax: 100_000_000,
  minViews: 1_000,
  minMultiplier: 2,
  minEngagementRate: 0,
  maxAgeDays: 180,
  durationMinSeconds: 0,
  durationMaxSeconds: 7_200,
  language: "any",
  region: "any",
  exactOnly: false,
  scanDepth: "fast",
  sort: "outlyrScore",
};

export function applyFilters(
  videos: VideoAnalysis[],
  filters: SearchFilters,
): VideoAnalysis[] {
  return videos.filter((video) => {
    if (filters.format !== "all" && video.format !== filters.format) return false;
    if (video.channel.subscriberCount < filters.subscriberMin) return false;
    if (video.channel.subscriberCount > filters.subscriberMax) return false;
    if (video.views < filters.minViews) return false;
    if (video.metrics.multiplier < filters.minMultiplier) return false;
    if (video.metrics.engagementRate < filters.minEngagementRate) return false;
    if (filters.maxAgeDays > 0 && video.metrics.ageDays > filters.maxAgeDays) return false;
    if (video.durationSeconds < filters.durationMinSeconds) return false;
    if (video.durationSeconds > filters.durationMaxSeconds) return false;
    if (filters.exactOnly && video.baseline.kind !== "channel-median") return false;
    return true;
  });
}

export function sortVideos(videos: VideoAnalysis[], sort: SortKey): VideoAnalysis[] {
  const sorted = [...videos];
  sorted.sort((a, b) => {
    if (sort === "publishedAt") {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    }
    if (sort === "views") return b.views - a.views;
    if (sort === "multiplier") return b.metrics.multiplier - a.metrics.multiplier;
    if (sort === "viewsPerHour") return b.metrics.viewsPerHour - a.metrics.viewsPerHour;
    if (sort === "engagementRate") return b.metrics.engagementRate - a.metrics.engagementRate;
    if (sort === "confidence") return b.metrics.confidence - a.metrics.confidence;
    return b.metrics.outlyrScore - a.metrics.outlyrScore;
  });
  return sorted;
}

export function filterAndSort(
  videos: VideoAnalysis[],
  filters: SearchFilters,
): VideoAnalysis[] {
  return sortVideos(applyFilters(videos, filters), filters.sort);
}
