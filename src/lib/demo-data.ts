import type { BaselineStats, ChannelInfo, RawVideo } from "@/lib/types";
import { estimateBaseline } from "@/lib/scoring";

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function exactBaseline(medianViews: number, sampleSize = 14): BaselineStats {
  const ratios = [0.58, 0.72, 0.82, 0.9, 0.96, 1, 1.04, 1.1, 1.18, 1.32, 1.55, 2.1];
  return {
    kind: "channel-median",
    medianViews,
    sampleSize,
    comparableSampleSize: ratios.length,
    views: ratios.map((ratio) => Math.round(medianViews * ratio)),
  };
}

function channel(
  id: string,
  title: string,
  subscriberCount: number,
): ChannelInfo {
  return {
    id,
    title,
    subscriberCount,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(title)}`,
  };
}

const systems = channel("demo-ch-systems", "Systems You Actually Use", 4_800);
const money = channel("demo-ch-money", "Quiet Money Lab", 12_400);
const builder = channel("demo-ch-builder", "Builder Notes", 31_000);
const kitchen = channel("demo-ch-kitchen", "Small Kitchen Systems", 8_700);
const design = channel("demo-ch-design", "Designproof", 72_000);
const fitness = channel("demo-ch-fitness", "Long Game Fitness", 140_000);
const operator = channel("demo-ch-operator", "AI Operator", 18_000);
const learning = channel("demo-ch-learning", "Learning Leverage", 9_300);
const scale = channel("demo-ch-scale", "Scale Signal", 2_400_000);

function searchUrl(title: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(title)}`;
}

function demoVideo(input: {
  id: string;
  title: string;
  channel: ChannelInfo;
  publishedDaysAgo: number;
  durationSeconds: number;
  views: number;
  likes: number;
  comments: number;
  baseline: BaselineStats;
  topics: string[];
  language?: string;
}): RawVideo {
  return {
    id: input.id,
    title: input.title,
    description: `Demo result for ${input.title}`,
    url: searchUrl(input.title),
    publishedAt: daysAgo(input.publishedDaysAgo),
    durationSeconds: input.durationSeconds,
    views: input.views,
    likes: input.likes,
    comments: input.comments,
    topics: input.topics,
    language: input.language ?? "en",
    channel: input.channel,
    baseline: input.baseline,
  };
}

export const DEMO_RAW_VIDEOS: RawVideo[] = [
  demoVideo({
    id: "demo-001",
    title: "I tested 7 creator systems for 30 days. Only one survived.",
    channel: systems,
    publishedDaysAgo: 19,
    durationSeconds: 18 * 60 + 12,
    views: 84_000,
    likes: 3_900,
    comments: 410,
    baseline: exactBaseline(3_000),
    topics: ["creator growth", "productivity"],
  }),
  demoVideo({
    id: "demo-002",
    title: "The 12 minute weekly review that saved my channel",
    channel: systems,
    publishedDaysAgo: 47,
    durationSeconds: 12 * 60 + 4,
    views: 22_000,
    likes: 920,
    comments: 104,
    baseline: exactBaseline(3_000),
    topics: ["creator growth", "productivity"],
  }),
  demoVideo({
    id: "demo-003",
    title: "Stop planning videos like a hobbyist",
    channel: systems,
    publishedDaysAgo: 8,
    durationSeconds: 42,
    views: 65_000,
    likes: 4_700,
    comments: 380,
    baseline: exactBaseline(2_200),
    topics: ["creator growth"],
  }),
  demoVideo({
    id: "demo-004",
    title: "I replaced my research workflow with one AI agent",
    channel: operator,
    publishedDaysAgo: 12,
    durationSeconds: 16 * 60 + 35,
    views: 140_000,
    likes: 6_200,
    comments: 820,
    baseline: exactBaseline(9_000),
    topics: ["AI workflows", "productivity"],
  }),
  demoVideo({
    id: "demo-005",
    title: "5 AI automations beginners should build first",
    channel: operator,
    publishedDaysAgo: 63,
    durationSeconds: 10 * 60 + 44,
    views: 51_000,
    likes: 2_100,
    comments: 245,
    baseline: exactBaseline(9_000),
    topics: ["AI workflows", "coding"],
  }),
  demoVideo({
    id: "demo-006",
    title: "Your AI prompts fail before you type them",
    channel: operator,
    publishedDaysAgo: 5,
    durationSeconds: 38,
    views: 95_000,
    likes: 6_900,
    comments: 520,
    baseline: estimateBaseline(18_000, "short"),
    topics: ["AI workflows"],
  }),
  demoVideo({
    id: "demo-007",
    title: "The boring money system behind my first $10k month",
    channel: money,
    publishedDaysAgo: 27,
    durationSeconds: 14 * 60 + 18,
    views: 71_000,
    likes: 2_860,
    comments: 390,
    baseline: exactBaseline(6_000),
    topics: ["money systems", "creator growth"],
  }),
  demoVideo({
    id: "demo-008",
    title: "Why your budget fails in the first 9 days",
    channel: money,
    publishedDaysAgo: 9,
    durationSeconds: 34,
    views: 44_000,
    likes: 2_800,
    comments: 260,
    baseline: exactBaseline(5_500),
    topics: ["money systems"],
  }),
  demoVideo({
    id: "demo-009",
    title: "I built a SaaS in 14 days with no audience",
    channel: builder,
    publishedDaysAgo: 21,
    durationSeconds: 22 * 60 + 8,
    views: 190_000,
    likes: 8_400,
    comments: 1_120,
    baseline: exactBaseline(18_000),
    topics: ["coding", "money systems"],
  }),
  demoVideo({
    id: "demo-010",
    title: "Nobody ships faster because of these 6 habits",
    channel: builder,
    publishedDaysAgo: 78,
    durationSeconds: 11 * 60 + 20,
    views: 29_000,
    likes: 1_150,
    comments: 90,
    baseline: exactBaseline(18_000),
    topics: ["coding", "productivity"],
  }),
  demoVideo({
    id: "demo-011",
    title: "The CLI trick senior developers actually use",
    channel: builder,
    publishedDaysAgo: 6,
    durationSeconds: 52,
    views: 73_000,
    likes: 4_100,
    comments: 330,
    baseline: estimateBaseline(31_000, "short"),
    topics: ["coding"],
  }),
  demoVideo({
    id: "demo-012",
    title: "Your thumbnails are too clean. Here is the proof.",
    channel: design,
    publishedDaysAgo: 16,
    durationSeconds: 9 * 60 + 48,
    views: 210_000,
    likes: 9_100,
    comments: 960,
    baseline: exactBaseline(40_000),
    topics: ["design", "creator growth"],
  }),
  demoVideo({
    id: "demo-013",
    title: "3 layout mistakes that make dashboards look cheap",
    channel: design,
    publishedDaysAgo: 42,
    durationSeconds: 13 * 60 + 18,
    views: 95_000,
    likes: 3_800,
    comments: 310,
    baseline: exactBaseline(40_000),
    topics: ["design"],
  }),
  demoVideo({
    id: "demo-014",
    title: "I walked 20k steps daily for 90 days",
    channel: fitness,
    publishedDaysAgo: 24,
    durationSeconds: 17 * 60 + 30,
    views: 620_000,
    likes: 22_000,
    comments: 2_200,
    baseline: exactBaseline(110_000),
    topics: ["fitness"],
  }),
  demoVideo({
    id: "demo-015",
    title: "The worst fat loss advice is still everywhere",
    channel: fitness,
    publishedDaysAgo: 11,
    durationSeconds: 39,
    views: 310_000,
    likes: 19_000,
    comments: 1_500,
    baseline: exactBaseline(80_000),
    topics: ["fitness"],
  }),
  demoVideo({
    id: "demo-016",
    title: "I cooked 30 dinners with 5 ingredients",
    channel: kitchen,
    publishedDaysAgo: 31,
    durationSeconds: 15 * 60 + 2,
    views: 110_000,
    likes: 5_100,
    comments: 480,
    baseline: exactBaseline(5_000),
    topics: ["education", "food systems"],
  }),
  demoVideo({
    id: "demo-017",
    title: "This $12 knife beat my $180 knife",
    channel: kitchen,
    publishedDaysAgo: 4,
    durationSeconds: 45,
    views: 180_000,
    likes: 12_000,
    comments: 920,
    baseline: exactBaseline(5_000),
    topics: ["food systems", "comparison"],
  }),
  demoVideo({
    id: "demo-018",
    title: "How to learn anything 2x faster without burnout",
    channel: learning,
    publishedDaysAgo: 58,
    durationSeconds: 19 * 60 + 22,
    views: 85_000,
    likes: 4_200,
    comments: 370,
    baseline: exactBaseline(7_000),
    topics: ["education", "productivity"],
  }),
  demoVideo({
    id: "demo-019",
    title: "We tested 100 viral hooks so you do not have to",
    channel: scale,
    publishedDaysAgo: 14,
    durationSeconds: 24 * 60 + 16,
    views: 4_200_000,
    likes: 112_000,
    comments: 8_400,
    baseline: exactBaseline(3_000_000),
    topics: ["creator growth", "education"],
  }),
  demoVideo({
    id: "demo-020",
    title: "The editing mistake even huge creators make",
    channel: scale,
    publishedDaysAgo: 22,
    durationSeconds: 12 * 60 + 2,
    views: 5_800_000,
    likes: 138_000,
    comments: 10_200,
    baseline: exactBaseline(3_000_000),
    topics: ["creator growth", "design"],
  }),
  demoVideo({
    id: "demo-021",
    title: "7 tiny setup changes that made my desk disappear",
    channel: systems,
    publishedDaysAgo: 96,
    durationSeconds: 8 * 60 + 44,
    views: 8_800,
    likes: 370,
    comments: 40,
    baseline: exactBaseline(3_000),
    topics: ["productivity", "design"],
  }),
  demoVideo({
    id: "demo-022",
    title: "I let an AI agent run my content calendar for 14 days",
    channel: operator,
    publishedDaysAgo: 3,
    durationSeconds: 13 * 60 + 20,
    views: 61_000,
    likes: 2_900,
    comments: 430,
    baseline: estimateBaseline(18_000, "long"),
    topics: ["AI workflows", "creator growth"],
  }),
  demoVideo({
    id: "demo-023",
    title: "The one question that fixed my retention graphs",
    channel: design,
    publishedDaysAgo: 7,
    durationSeconds: 10 * 60 + 8,
    views: 122_000,
    likes: 5_700,
    comments: 610,
    baseline: estimateBaseline(72_000, "long"),
    topics: ["creator growth", "design"],
  }),
  demoVideo({
    id: "demo-024",
    title: "Why beginners should copy outcomes, not videos",
    channel: learning,
    publishedDaysAgo: 2,
    durationSeconds: 36,
    views: 31_000,
    likes: 2_100,
    comments: 210,
    baseline: exactBaseline(5_000),
    topics: ["education", "creator growth"],
  }),
];
