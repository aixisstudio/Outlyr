import { describe, expect, it } from "vitest";
import { findSimilarVideos } from "@/lib/patterns";
import type { VideoAnalysis } from "@/lib/types";

function analysis(id: string, overrides: Partial<VideoAnalysis>): VideoAnalysis {
  return {
    id,
    title: id,
    url: "",
    publishedAt: new Date().toISOString(),
    durationSeconds: 600,
    views: 1000,
    likes: 10,
    comments: 2,
    topics: ["creator growth"],
    channel: { id: `${id}-channel`, title: id, url: "", subscriberCount: 10000 },
    baseline: { kind: "channel-median", medianViews: 500, sampleSize: 8, comparableSampleSize: 8, views: [500] },
    format: "long",
    metrics: {
      multiplier: 2,
      robustZ: null,
      viewsPerHour: 10,
      engagementRate: 1,
      viewsPerSubscriber: 0.1,
      ageDays: 10,
      componentScores: { multiplier: 50, momentum: 50, engagement: 50, recency: 50, leverage: 50 },
      outlyrScore: 60,
      confidence: 80,
    },
    evidence: [],
    risks: [],
    titleSignals: ["curiosity gap"],
    adaptation: [],
    ...overrides,
  };
}

describe("findSimilarVideos", () => {
  it("ranks shared packaging mechanisms above unrelated videos", () => {
    const target = analysis("target", { topics: ["AI workflows"], titleSignals: ["curiosity gap", "numbered promise"] });
    const close = analysis("close", { topics: ["AI workflows"], titleSignals: ["curiosity gap", "numbered promise"] });
    const unrelated = analysis("unrelated", { topics: ["fitness"], titleSignals: ["question hook"] });
    const matches = findSimilarVideos(target, [unrelated, close]);
    expect(matches[0]?.video.id).toBe("close");
  });
});
