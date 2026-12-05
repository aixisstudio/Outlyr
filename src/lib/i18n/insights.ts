import type { TranslationValues } from "@/lib/i18n/config";

type Translate = (key: string, values?: TranslationValues) => string;

export function localizeEvidence(text: string, multiplierValue: number, t: Translate): string {
  if (text.endsWith("x its channel baseline")) {
    return t("{multiplier}x its channel baseline", { multiplier: multiplierValue });
  }
  if (text.endsWith("x baseline, a strong breakout")) {
    return t("{multiplier}x baseline, a strong breakout", { multiplier: multiplierValue });
  }
  if (text.endsWith("x baseline, worth studying")) {
    return t("{multiplier}x baseline, worth studying", { multiplier: multiplierValue });
  }
  return t(text);
}

export function localizeAdaptation(text: string, t: Translate): string {
  const dynamic = text.match(/^Keep the proven promise structure, then swap the subject for a fresh angle inside (.+)\.$/);
  if (dynamic) {
    return t("Keep the proven promise structure, then swap the subject for a fresh angle inside {topic}.", { topic: t(dynamic[1]) });
  }
  return t(text);
}
