import type { VideoAnalysis } from "@/lib/types";

const SIGNAL_PATTERNS: Array<{ label: string; test: RegExp }> = [
  { label: "numbered promise", test: /\b\d+\b|top \d|\d+ ways/i },
  { label: "mistake avoidance", test: /mistake|avoid|stop doing|never/i },
  { label: "timeboxed outcome", test: /\b(?:in|for|within)\s+\d+\s+(days?|weeks?|months?|minutes?|hours?)\b/i },
  { label: "comparison tension", test: /\bvs\.?\b|versus|instead of|better than/i },
  { label: "curiosity gap", test: /nobody|no one|secret|truth|actually|really|hidden/i },
  { label: "beginner promise", test: /beginner|start|first|zero|from scratch/i },
  { label: "authority proof", test: /expert|scientist|doctor|engineer|professor|ceo/i },
  { label: "negative leverage", test: /worst|ruin|kill|destroy|fail|lie|warning/i },
  { label: "question hook", test: /\?/ },
  { label: "money or growth stakes", test: /\$|money|revenue|growth|income|sales/i },
];

const TOPIC_LEXICON: Array<{ label: string; words: string[] }> = [
  { label: "AI workflows", words: ["ai", "agents", "automation", "claude", "chatgpt", "llm"] },
  { label: "creator growth", words: ["creator", "youtube", "audience", "channel", "content"] },
  { label: "money systems", words: ["money", "invest", "finance", "income", "revenue", "wealth"] },
  { label: "productivity", words: ["productivity", "focus", "habit", "system", "time"] },
  { label: "fitness", words: ["fitness", "muscle", "workout", "health", "sleep"] },
  { label: "coding", words: ["code", "coding", "software", "developer", "app", "saas"] },
  { label: "design", words: ["design", "ux", "ui", "brand", "thumbnail"] },
  { label: "education", words: ["learn", "study", "school", "course", "lesson"] },
];

export function extractTitleSignals(title: string): string[] {
  return SIGNAL_PATTERNS.filter((pattern) => pattern.test.test(title)).map(
    (pattern) => pattern.label,
  );
}

export function inferTopics(text: string): string[] {
  const normalized = text.toLowerCase();
  const matches = TOPIC_LEXICON.filter((topic) =>
    topic.words.some((word) => normalized.includes(word)),
  ).map((topic) => topic.label);
  return matches.length > 0 ? matches : ["general"];
}

export function buildAdaptation(video: VideoAnalysis): string[] {
  const signals = video.titleSignals;
  const output: string[] = [];
  const coreTopic = video.topics[0] ?? "your niche";

  output.push(
    `Keep the proven promise structure, then swap the subject for a fresh angle inside ${coreTopic}.`,
  );
  if (signals.includes("numbered promise")) {
    output.push("Use a specific number, but make the list smaller or sharper than the reference.");
  }
  if (signals.includes("mistake avoidance")) {
    output.push("Open with the costliest mistake first, then promise the correction sequence.");
  }
  if (signals.includes("timeboxed outcome")) {
    output.push("Keep the time constraint concrete and credible for your audience.");
  }
  if (signals.includes("comparison tension")) {
    output.push("Frame the old method against the new method in the first line and thumbnail.");
  }
  if (signals.includes("curiosity gap")) {
    output.push("Withhold the mechanism, not the payoff. The viewer should know what they will gain.");
  }
  if (video.format === "short") {
    output.push("Compress the setup into the first second and design the final beat to loop.");
  } else {
    output.push("Package the payoff in the title, then structure the opening around one visible proof asset.");
  }
  return output.slice(0, 4);
}

export interface PatternCluster {
  label: string;
  count: number;
  averageMultiplier: number;
  averageScore: number;
  examples: string[];
}

export function clusterPatterns(videos: VideoAnalysis[]): PatternCluster[] {
  const clusters = new Map<string, VideoAnalysis[]>();

  for (const video of videos) {
    const keys = new Set<string>();
    for (const topic of video.topics) keys.add(topic);
    for (const signal of video.titleSignals.slice(0, 2)) keys.add(signal);
    if (video.format === "short") keys.add("short form mechanics");
    if (video.channel.subscriberCount < 25_000) keys.add("small channel breakout");
    for (const key of keys) {
      const group = clusters.get(key) ?? [];
      group.push(video);
      clusters.set(key, group);
    }
  }

  return [...clusters.entries()]
    .map(([label, group]) => ({
      label,
      count: group.length,
      averageMultiplier:
        group.reduce((sum, video) => sum + video.metrics.multiplier, 0) / group.length,
      averageScore:
        group.reduce((sum, video) => sum + video.metrics.outlyrScore, 0) / group.length,
      examples: group
        .slice()
        .sort((a, b) => b.metrics.outlyrScore - a.metrics.outlyrScore)
        .slice(0, 3)
        .map((video) => video.title),
    }))
    .filter((cluster) => cluster.count >= 2)
    .sort((a, b) => b.averageScore - a.averageScore)
    .slice(0, 6);
}

export interface SimilarVideoMatch {
  video: VideoAnalysis;
  score: number;
  sharedSignals: string[];
  sharedTopics: string[];
}

export function findSimilarVideos(
  target: VideoAnalysis,
  candidates: VideoAnalysis[],
  limit = 3,
): SimilarVideoMatch[] {
  return candidates
    .filter((candidate) => candidate.id !== target.id)
    .map((candidate) => {
      const sharedSignals = candidate.titleSignals.filter((signal) => target.titleSignals.includes(signal));
      const sharedTopics = candidate.topics.filter((topic) => target.topics.includes(topic));
      const sameFormat = candidate.format === target.format ? 1 : 0;
      const channelScaleSimilarity = Math.max(
        0,
        1 - Math.abs(Math.log10(Math.max(1, candidate.channel.subscriberCount) / Math.max(1, target.channel.subscriberCount))) / 2,
      );
      const evidenceWeight = Math.min(2, candidate.metrics.outlyrScore / 50);
      const score =
        sharedSignals.length * 3 +
        sharedTopics.length * 2.5 +
        sameFormat +
        channelScaleSimilarity +
        evidenceWeight;
      return { video: candidate, score, sharedSignals, sharedTopics };
    })
    .filter((match) => match.sharedTopics.length > 0 && match.sharedSignals.length + match.sharedTopics.length >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
