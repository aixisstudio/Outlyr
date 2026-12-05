import { describe, expect, it } from "vitest";
import { LANGS, resolveLocale } from "@/lib/i18n/config";
import en from "@/lib/i18n/locales/en";
import fr from "@/lib/i18n/locales/fr";
import es from "@/lib/i18n/locales/es";
import de from "@/lib/i18n/locales/de";
import ru from "@/lib/i18n/locales/ru";
import ja from "@/lib/i18n/locales/ja";
import ptBR from "@/lib/i18n/locales/pt-BR";
import zhCN from "@/lib/i18n/locales/zh-CN";

const dictionaries = { en, fr, es, de, ru, ja, "pt-BR": ptBR, "zh-CN": zhCN };

function tokens(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe("i18n language resolution", () => {
  it("matches Wiretap language coverage", () => {
    expect(LANGS).toEqual(["en", "fr", "es", "de", "ru", "ja", "pt-BR", "zh-CN"]);
  });

  it("uses a saved language first", () => {
    expect(resolveLocale("fr", "en-US")).toBe("fr");
  });

  it("maps Portuguese and Chinese browser languages like Wiretap", () => {
    expect(resolveLocale(null, "pt-PT")).toBe("pt-BR");
    expect(resolveLocale(null, "zh-TW")).toBe("zh-CN");
  });

  it("falls back to English for unsupported languages", () => {
    expect(resolveLocale(null, "ko-KR")).toBe("en");
  });
});

describe("locale dictionaries", () => {
  it("covers the same keys in every language", () => {
    const englishKeys = Object.keys(en).sort();
    expect(englishKeys.length).toBeGreaterThan(150);
    for (const lang of LANGS) {
      expect(Object.keys(dictionaries[lang]).sort()).toEqual(englishKeys);
    }
  });

  it("preserves interpolation tokens", () => {
    for (const [key, englishValue] of Object.entries(en)) {
      for (const lang of LANGS) {
        expect(tokens(dictionaries[lang][key]), `${lang}:${key}`).toEqual(tokens(englishValue));
      }
    }
  });

  it("does not leave core copy untranslated in French", () => {
    expect(fr["Scan outliers"]).not.toBe("Scan outliers");
    expect(fr["Breakout board"]).not.toBe("Breakout board");
  });
});

describe("generated insight localization", () => {
  it("localizes dynamic evidence templates and interpolation", async () => {
    const { localizeEvidence } = await import("@/lib/i18n/insights");
    const t = (key: string, values?: Record<string, string | number>) => {
      const template = fr[key] ?? key;
      return template.replace(/\{(\w+)\}/g, (_, name) => String(values?.[name] ?? `{${name}}`));
    };
    const localized = localizeEvidence("36x its channel baseline", 36, t);
    expect(localized).toContain("36");
    expect(localized).not.toBe("36x its channel baseline");
  });
});
