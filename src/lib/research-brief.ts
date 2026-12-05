import type { VideoAnalysis } from "@/lib/types";
import type { TranslationValues } from "@/lib/i18n/config";
import { compactNumber, duration, multiplier, percent } from "@/lib/format";
import { localizeAdaptation, localizeEvidence } from "@/lib/i18n/insights";

type Translate = (key: string, values?: TranslationValues) => string;

export function buildResearchBrief(video: VideoAnalysis, t?: Translate): string {
  const tr = (key: string, values?: TranslationValues) => t ? t(key, values) : key;
  const lines = [
    `# ${tr("Outlyr research brief")}: ${video.title}`,
    "",
    `${tr("Source")}: ${video.url}`,
    `${tr("Channel")}: ${video.channel.title} (${tr("{count} subscribers", { count: compactNumber(video.channel.subscriberCount) })})`,
    `${tr("Format")}: ${tr(video.format)}, ${duration(video.durationSeconds)}`,
    "",
    `## ${tr("Performance")}`,
    `- ${tr("Outlyr score")}: ${Math.round(video.metrics.outlyrScore)}/100`,
    `- ${tr("Multiplier")}: ${multiplier(video.metrics.multiplier)} ${tr("vs channel median")}`,
    `- ${tr("Views")}: ${compactNumber(video.views)}`,
    `- ${tr("Velocity")}: ${compactNumber(Math.round(video.metrics.viewsPerHour))} ${tr("views per hour")}`,
    `- ${tr("Engagement")}: ${percent(video.metrics.engagementRate)}`,
    `- ${tr("Confidence")}: ${Math.round(video.metrics.confidence)}%`,
    "",
    `## ${tr("Evidence")}`,
    ...(video.evidence.length
      ? video.evidence.map((item) => `- ${localizeEvidence(item, video.metrics.multiplier, tr)}`)
      : [`- ${tr("No strong evidence captured")}`]),
    "",
    `## ${tr("Risks")}`,
    ...(video.risks.length
      ? video.risks.map((item) => `- ${tr(item)}`)
      : [`- ${tr("No major evidence risk flagged")}`]),
    "",
    `## ${tr("Packaging signals")}`,
    ...(video.titleSignals.length
      ? video.titleSignals.map((item) => `- ${tr(item)}`)
      : [`- ${tr("no dominant title pattern")}`]),
    "",
    `## ${tr("Adaptation plan")}`,
    ...video.adaptation.map((item, index) => `${index + 1}. ${localizeAdaptation(item, tr)}`),
    "",
    tr("Copy the mechanism, not the video. Use outliers to understand promise structure, proof design, pacing, title tension and thumbnail hierarchy. Then rebuild those mechanics around your own expertise, audience and evidence."),
  ];
  return `${lines.join("\n")}\n`;
}
