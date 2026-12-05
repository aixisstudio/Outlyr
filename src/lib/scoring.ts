import type {
  BaselineStats,
  RawVideo,
  UploadReference,
  VideoAnalysis,
  VideoFormat,
} from "@/lib/types";
import {
  buildAdaptation,
  extractTitleSignals,
  inferTopics,
} from "@/lib/patterns";

const DAY_MS = 24 * 60 * 60 * 1000;
const SHORT_MAX_SECONDS = 75;

export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value));
}

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
}

export function medianAbsoluteDeviation(values: number[]): number {
  if (values.length === 0) return 0;
  const center = median(values);
  return median(values.map((value) => Math.abs(value - center)));
}

export function parseISO8601Duration(duration: string): number {
  const match = duration.match(
    /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/,
  );
  if (!match) return 0;
  const [, days = "0", hours = "0", minutes = "0", seconds = "0"] = match;
  return (
    Number(days) * 86400 +
    Number(hours) * 3600 +
    Number(minutes) * 60 +
    Number(seconds)
  );
}

export function classifyFormat(durationSeconds: number): VideoFormat {
  return durationSeconds <= SHORT_MAX_SECONDS ? "short" : "long";
}

function percentileRank(values: number[], target: number): number {
  if (values.length <= 1) return 50;
  const sorted = [...values].sort((a, b) => a - b);
  let index = 0;
  while (index < sorted.length && sorted[index] <= target) index += 1;
  return clamp(((index - 1) / (sorted.length - 1)) * 100);
}

function robustZScore(value: number, values: number[]): number | null {
  if (values.length < 5) return null;
  const logValues = values.map((item) => Math.log1p(item));
  const center = median(logValues);
  const deviation = medianAbsoluteDeviation(logValues);
  if (deviation === 0) return null;
  return (0.6745 * (Math.log1p(value) - center)) / deviation;
}

function expectedReachRate(subscribers: number, format: VideoFormat): number {
  if (format === "short") {
    if (subscribers < 1_000) return 0.55;
    if (subscribers < 10_000) return 0.42;
    if (subscribers < 100_000) return 0.3;
    if (subscribers < 1_000_000) return 0.2;
    return 0.12;
  }
  if (subscribers < 1_000) return 0.32;
  if (subscribers < 10_000) return 0.24;
  if (subscribers < 100_000) return 0.16;
  if (subscribers < 1_000_000) return 0.1;
  return 0.06;
}

export function estimateBaseline(
  subscriberCount: number,
  format: VideoFormat,
): BaselineStats {
  const medianViews = Math.max(
    75,
    Math.round(subscriberCount * expectedReachRate(subscriberCount, format)),
  );
  return {
    kind: "subscriber-proxy",
    medianViews,
    sampleSize: 0,
    comparableSampleSize: 0,
    views: [],
  };
}

export function buildChannelBaseline(
  uploads: UploadReference[],
  target: Pick<RawVideo, "id" | "durationSeconds" | "publishedAt">,
  now = new Date(),
): BaselineStats {
  const targetFormat = classifyFormat(target.durationSeconds);
  const candidates = uploads.filter((upload) => upload.id !== target.id);
  const sameFormat = candidates.filter(
    (upload) => classifyFormat(upload.durationSeconds) === targetFormat,
  );
  const similarLength = sameFormat.filter(
    (upload) =>
      upload.durationSeconds >= target.durationSeconds * 0.5 &&
      upload.durationSeconds <= target.durationSeconds * 2,
  );
  const lengthPool = similarLength.length >= 5 ? similarLength : sameFormat;
  const settled = lengthPool.filter(
    (upload) => now.getTime() - new Date(upload.publishedAt).getTime() >= 7 * DAY_MS,
  );
  const pool = settled.length >= 5 ? settled : lengthPool;
  const views = pool.map((upload) => upload.views).filter((value) => value >= 0);

  if (views.length === 0) {
    return {
      kind: "channel-median",
      medianViews: 0,
      sampleSize: candidates.length,
      comparableSampleSize: 0,
      views: [],
    };
  }

  return {
    kind: "channel-median",
    medianViews: Math.max(1, median(views)),
    sampleSize: candidates.length,
    comparableSampleSize: views.length,
    views,
  };
}

function multiplierScore(multiplier: number): number {
  if (multiplier <= 1) return 0;
  return clamp((Math.log2(multiplier) / Math.log2(20)) * 100);
}

function engagementScore(rate: number, format: VideoFormat): number {
  const benchmark = format === "short" ? 7 : 4;
  return clamp((rate / benchmark) * 100);
}

function recencyScore(ageDays: number): number {
  return clamp(100 * (1 - ageDays / 180));
}

function leverageScore(viewsPerSubscriber: number): number {
  if (viewsPerSubscriber <= 0.05) return 0;
  return clamp((Math.log10(viewsPerSubscriber + 1) / Math.log10(21)) * 100);
}

function confidenceFor(
  baseline: BaselineStats,
  ageDays: number,
  comparableSampleSize: number,
): number {
  if (baseline.kind === "subscriber-proxy") {
    return clamp(34 + (baseline.medianViews > 0 ? 8 : 0) - (ageDays < 2 ? 6 : 0), 10, 52);
  }
  if (comparableSampleSize === 0) return 18;
  const sampleScore = Math.min(28, comparableSampleSize * 2.4);
  const stabilityScore = comparableSampleSize >= 8 ? 14 : comparableSampleSize >= 5 ? 9 : 2;
  const freshnessPenalty = ageDays < 2 ? 7 : 0;
  return clamp(46 + sampleScore + stabilityScore - freshnessPenalty, 20, 96);
}

function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function buildEvidence(video: RawVideo, metrics: VideoAnalysis["metrics"]): string[] {
  const evidence: string[] = [];
  if (metrics.multiplier >= 10) {
    evidence.push(`${round(metrics.multiplier)}x its channel baseline`);
  } else if (metrics.multiplier >= 5) {
    evidence.push(`${round(metrics.multiplier)}x baseline, a strong breakout`);
  } else if (metrics.multiplier >= 2) {
    evidence.push(`${round(metrics.multiplier)}x baseline, worth studying`);
  }
  if (video.channel.subscriberCount < 25_000 && metrics.multiplier >= 3) {
    evidence.push("small channel signal, low audience carryover");
  }
  if (metrics.ageDays <= 14 && metrics.viewsPerHour > 0) {
    evidence.push("recent upload with active compounding");
  }
  if (metrics.engagementRate >= (video.durationSeconds <= SHORT_MAX_SECONDS ? 7 : 4)) {
    evidence.push("engagement density above benchmark");
  }
  if (metrics.robustZ !== null && metrics.robustZ >= 3.5) {
    evidence.push("statistical outlier by robust z score");
  }
  return evidence.slice(0, 4);
}

function buildRisks(video: RawVideo, metrics: VideoAnalysis["metrics"]): string[] {
  const risks: string[] = [];
  if (video.baseline.kind === "subscriber-proxy") {
    risks.push("baseline estimated from channel size");
  }
  if (
    video.baseline.kind === "channel-median" &&
    video.baseline.comparableSampleSize < 5
  ) {
    risks.push("few comparable uploads in baseline");
  }
  if (metrics.ageDays < 2) {
    risks.push("very recent, velocity can be unstable");
  }
  if (video.views < 10_000) {
    risks.push("small absolute sample of views");
  }
  return risks.slice(0, 3);
}

export function analyzeVideos(rawVideos: RawVideo[], now = new Date()): VideoAnalysis[] {
  const velocities = rawVideos.map((video) => {
    const ageHours = Math.max(
      1,
      (now.getTime() - new Date(video.publishedAt).getTime()) / 3_600_000,
    );
    return video.views / ageHours;
  });

  return rawVideos.map((video, videoIndex) => {
    const format = classifyFormat(video.durationSeconds);
    const ageDays = Math.max(
      0,
      (now.getTime() - new Date(video.publishedAt).getTime()) / DAY_MS,
    );
    const viewsPerHour = velocities[videoIndex] ?? 0;
    const baselineViews = Math.max(1, video.baseline.medianViews);
    const multiplier = video.views / baselineViews;
    const engagementRate = video.views > 0 ? ((video.likes + video.comments) / video.views) * 100 : 0;
    const viewsPerSubscriber = video.channel.subscriberCount > 0 ? video.views / video.channel.subscriberCount : 0;
    const components = {
      multiplier: multiplierScore(multiplier),
      momentum: percentileRank(velocities, viewsPerHour),
      engagement: engagementScore(engagementRate, format),
      recency: recencyScore(ageDays),
      leverage: leverageScore(viewsPerSubscriber),
    };
    const outlyrScore = clamp(
      components.multiplier * 0.45 +
        components.momentum * 0.2 +
        components.engagement * 0.15 +
        components.recency * 0.1 +
        components.leverage * 0.1,
    );
    const metrics = {
      multiplier: round(multiplier, 2),
      robustZ: robustZScore(video.views, video.baseline.views),
      viewsPerHour: round(viewsPerHour, 1),
      engagementRate: round(engagementRate, 2),
      viewsPerSubscriber: round(viewsPerSubscriber, 2),
      ageDays: round(ageDays, 1),
      componentScores: {
        multiplier: round(components.multiplier),
        momentum: round(components.momentum),
        engagement: round(components.engagement),
        recency: round(components.recency),
        leverage: round(components.leverage),
      },
      outlyrScore: round(outlyrScore),
      confidence: round(
        confidenceFor(video.baseline, ageDays, video.baseline.comparableSampleSize),
      ),
    };

    const topics = video.topics.length > 0 ? video.topics : inferTopics(video.title);
    const titleSignals = extractTitleSignals(video.title);
    const analysis: VideoAnalysis = {
      ...video,
      topics,
      format,
      metrics,
      evidence: buildEvidence(video, metrics),
      risks: buildRisks(video, metrics),
      titleSignals,
      adaptation: [],
    };
    analysis.adaptation = buildAdaptation(analysis);
    return analysis;
  });
}
