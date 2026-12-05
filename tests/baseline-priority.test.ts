import { describe, expect, it } from "vitest";
import { baselinePriority } from "@/lib/server/youtube";
import type { RawVideo } from "@/lib/types";

function video(overrides: Partial<RawVideo>): RawVideo {
  return {
    id: "v1",
    title: "Test",
    url: "https://youtube.com/watch?v=v1",
    publishedAt: new Date(Date.now() - 14 * 86_400_000).toISOString(),
    durationSeconds: 600,
    views: 10_000,
    likes: 100,
    comments: 20,
    topics: [],
    channel: {
      id: "c1",
      title: "Channel",
      url: "https://youtube.com/channel/c1",
      subscriberCount: 10_000,
    },
    baseline: {
      kind: "subscriber-proxy",
      medianViews: 1_000,
      sampleSize: 0,
      comparableSampleSize: 0,
      views: [],
    },
    ...overrides,
  };
}

describe("baselinePriority", () => {
  it("prioritizes a small-channel lift signal over raw large-channel reach", () => {
    const smallBreakout = video({
      views: 60_000,
      channel: { id: "small", title: "Small", url: "", subscriberCount: 8_000 },
      baseline: { kind: "subscriber-proxy", medianViews: 2_000, sampleSize: 0, comparableSampleSize: 0, views: [] },
    });
    const largeNormal = video({
      views: 2_000_000,
      channel: { id: "large", title: "Large", url: "", subscriberCount: 10_000_000 },
      baseline: { kind: "subscriber-proxy", medianViews: 600_000, sampleSize: 0, comparableSampleSize: 0, views: [] },
    });
    expect(baselinePriority(smallBreakout)).toBeGreaterThan(baselinePriority(largeNormal));
  });
});
