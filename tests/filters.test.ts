import { describe, expect, it } from "vitest";
import { analyzeVideos } from "@/lib/scoring";
import { applyFilters, DEFAULT_FILTERS, sortVideos } from "@/lib/filters";
import { DEMO_RAW_VIDEOS } from "@/lib/demo-data";
import { getDemoSearchResponse } from "@/lib/server/youtube";

const analyzed = analyzeVideos(DEMO_RAW_VIDEOS, new Date());

describe("filters", () => {
  it("filters by format, subscribers and multiplier", () => {
    const filtered = applyFilters(analyzed, {
      ...DEFAULT_FILTERS,
      format: "short",
      subscriberMax: 20_000,
      minMultiplier: 5,
      minViews: 1_000,
      maxAgeDays: 180,
    });
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((video) => video.format === "short")).toBe(true);
    expect(filtered.every((video) => video.channel.subscriberCount <= 20_000)).toBe(true);
    expect(filtered.every((video) => video.metrics.multiplier >= 5)).toBe(true);
  });

  it("sorts by outlyr score descending", () => {
    const sorted = sortVideos(analyzed, "outlyrScore");
    for (let index = 1; index < sorted.length; index += 1) {
      expect(sorted[index - 1].metrics.outlyrScore).toBeGreaterThanOrEqual(
        sorted[index].metrics.outlyrScore,
      );
    }
  });

  it("returns relevant synthetic results in demo mode", () => {
    const response = getDemoSearchResponse({
      ...DEFAULT_FILTERS,
      query: "AI",
      minMultiplier: 0,
      minViews: 0,
    });
    expect(response.mode).toBe("demo");
    expect(response.items.length).toBeGreaterThan(0);
    expect(response.items.every((item) => item.title.toLowerCase().includes("ai") || item.topics.join(" ").toLowerCase().includes("ai"))).toBe(true);
  });
});
