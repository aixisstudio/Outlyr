import { describe, expect, it } from "vitest";
import {
  analyzeVideos,
  buildChannelBaseline,
  classifyFormat,
  estimateBaseline,
  median,
  medianAbsoluteDeviation,
  parseISO8601Duration,
} from "@/lib/scoring";
import type { RawVideo } from "@/lib/types";

describe("scoring primitives", () => {
  it("parses ISO 8601 video durations", () => {
    expect(parseISO8601Duration("PT45S")).toBe(45);
    expect(parseISO8601Duration("PT12M4S")).toBe(724);
    expect(parseISO8601Duration("PT1H2M3S")).toBe(3723);
    expect(parseISO8601Duration("P1DT2H")).toBe(93600);
  });

  it("classifies Shorts with a 75 second ceiling", () => {
    expect(classifyFormat(75)).toBe("short");
    expect(classifyFormat(76)).toBe("long");
  });

  it("computes robust median statistics", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(medianAbsoluteDeviation([1, 1, 2, 2, 100])).toBe(1);
  });
});

describe("channel baselines", () => {
  const now = new Date("2026-12-01T00:00:00Z");
  const uploads = [
    { id: "a", views: 1000, durationSeconds: 600, publishedAt: "2026-11-01T00:00:00Z" },
    { id: "b", views: 1200, durationSeconds: 650, publishedAt: "2026-11-04T00:00:00Z" },
    { id: "c", views: 900, durationSeconds: 590, publishedAt: "2026-11-08T00:00:00Z" },
    { id: "d", views: 1100, durationSeconds: 620, publishedAt: "2026-11-11T00:00:00Z" },
    { id: "e", views: 1050, durationSeconds: 610, publishedAt: "2026-11-15T00:00:00Z" },
    { id: "short", views: 5000, durationSeconds: 40, publishedAt: "2026-11-16T00:00:00Z" },
  ];

  it("uses comparable long uploads and excludes the target", () => {
    const baseline = buildChannelBaseline(
      [...uploads, { id: "target", views: 10000, durationSeconds: 620, publishedAt: "2026-11-20T00:00:00Z" }],
      { id: "target", durationSeconds: 620, publishedAt: "2026-11-20T00:00:00Z" },
      now,
    );
    expect(baseline.kind).toBe("channel-median");
    expect(baseline.comparableSampleSize).toBe(5);
    expect(baseline.medianViews).toBe(1050);
  });

  it("does not mix Shorts into a long video baseline", () => {
    const baseline = buildChannelBaseline(
      uploads,
      { id: "target", durationSeconds: 620, publishedAt: "2026-11-20T00:00:00Z" },
      now,
    );
    expect(baseline.views).not.toContain(5000);
  });
});

function rawVideo(overrides: Partial<RawVideo>): RawVideo {
  return {
    id: "video",
    title: "I tested 5 systems for 30 days",
    url: "https://example.com/video",
    publishedAt: "2026-11-15T00:00:00Z",
    durationSeconds: 600,
    views: 10_000,
    likes: 400,
    comments: 80,
    topics: ["creator growth"],
    channel: {
      id: "channel",
      title: "Channel",
      url: "https://example.com/channel",
      subscriberCount: 2_000,
    },
    baseline: {
      kind: "channel-median",
      medianViews: 2_000,
      sampleSize: 12,
      comparableSampleSize: 10,
      views: [1500, 1800, 1900, 2000, 2100, 2200, 2500],
    },
    ...overrides,
  };
}

describe("video analysis", () => {
  const now = new Date("2026-12-01T00:00:00Z");

  it("scores a strong channel-relative breakout above a normal upload", () => {
    const breakout = rawVideo({ id: "breakout", views: 40_000 });
    const normal = rawVideo({ id: "normal", views: 2_000 });
    const [breakoutAnalysis, normalAnalysis] = analyzeVideos([breakout, normal], now);
    expect(breakoutAnalysis.metrics.multiplier).toBe(20);
    expect(breakoutAnalysis.metrics.outlyrScore).toBeGreaterThan(normalAnalysis.metrics.outlyrScore);
    expect(breakoutAnalysis.metrics.confidence).toBeGreaterThan(70);
  });

  it("marks subscriber proxy baselines as lower confidence", () => {
    const estimated = rawVideo({
      baseline: estimateBaseline(2_000, "long"),
    });
    const exact = rawVideo({});
    const [estimatedAnalysis] = analyzeVideos([estimated], now);
    const [exactAnalysis] = analyzeVideos([exact], now);
    expect(estimatedAnalysis.metrics.confidence).toBeLessThan(exactAnalysis.metrics.confidence);
    expect(estimatedAnalysis.risks).toContain("baseline estimated from channel size");
  });

  it("extracts actionable packaging signals", () => {
    const [analysis] = analyzeVideos([rawVideo({})], now);
    expect(analysis.titleSignals).toContain("numbered promise");
    expect(analysis.titleSignals).toContain("timeboxed outcome");
    expect(analysis.adaptation.length).toBeGreaterThan(1);
  });
});
