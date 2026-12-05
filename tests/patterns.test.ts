import { describe, expect, it } from "vitest";
import { analyzeVideos } from "@/lib/scoring";
import { clusterPatterns, extractTitleSignals, inferTopics } from "@/lib/patterns";
import { DEMO_RAW_VIDEOS } from "@/lib/demo-data";

describe("pattern intelligence", () => {
  it("detects packaging patterns in titles", () => {
    expect(extractTitleSignals("5 mistakes beginners make in 30 days")).toEqual(
      expect.arrayContaining(["numbered promise", "mistake avoidance", "timeboxed outcome", "beginner promise"]),
    );
  });

  it("infers topics from semantic keywords", () => {
    expect(inferTopics("How creators use AI agents to grow a channel")).toEqual(
      expect.arrayContaining(["AI workflows", "creator growth"]),
    );
  });

  it("clusters repeated proof signals", () => {
    const analyzed = analyzeVideos(DEMO_RAW_VIDEOS);
    const clusters = clusterPatterns(analyzed);
    expect(clusters.length).toBeGreaterThan(2);
    expect(clusters[0].count).toBeGreaterThanOrEqual(2);
    expect(clusters[0].examples.length).toBeGreaterThan(0);
  });
});
