import { describe, expect, it } from "vitest";
import { buildResearchBrief } from "@/lib/research-brief";
import { DEMO_RAW_VIDEOS } from "@/lib/demo-data";
import { analyzeVideos } from "@/lib/scoring";
import fr from "@/lib/i18n/locales/fr";

const video = analyzeVideos(DEMO_RAW_VIDEOS)[0];

describe("buildResearchBrief", () => {
  it("exports the evidence, risks and adaptation plan", () => {
    const brief = buildResearchBrief(video);
    expect(brief).toContain("Outlyr research brief");
    expect(brief).toContain("## Evidence");
    expect(brief).toContain("## Adaptation plan");
    expect(brief).toContain(video.url);
  });

  it("can localize brief structure", () => {
    const t = (key: string, values?: Record<string, string | number>) => {
      const template = fr[key] ?? key;
      return template.replace(/\{(\w+)\}/g, (_, name) => String(values?.[name] ?? `{${name}}`));
    };
    const brief = buildResearchBrief(video, t);
    expect(brief).toContain(fr["Outlyr research brief"]);
    expect(brief).not.toContain("## Evidence");
  });
});
