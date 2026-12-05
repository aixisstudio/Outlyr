import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const markdownTargets = (line: string) => Array.from(line.matchAll(/\[[^\]]*\]\(([^)]+)\)/g), (match) => match[1]);
const readmes: Array<[string, string, string]> = [
  ["README.md", "en", "English"],
  ["README.fr.md", "fr", "Français"],
  ["README.es.md", "es", "Español"],
  ["README.de.md", "de", "Deutsch"],
  ["README.ru.md", "ru", "Русский"],
  ["README.ja.md", "ja", "日本語"],
  ["README.pt-BR.md", "pt-BR", "Português"],
  ["README.zh-CN.md", "zh-CN", "中文"],
];

describe("Wiretap-style README set", () => {
  it("ships every Wiretap language", () => {
    for (const [file] of readmes) {
      expect(existsSync(join(root, file)), file).toBe(true);
    }
  });

  it("keeps the same presentation contract in every language", () => {
    for (const [file, , language] of readmes) {
      const content = readFileSync(join(root, file), "utf8");
      expect(content, file).toContain('<div align="center">');
      expect(content, file).toContain('<img src="public/brand/outlyr-mark.svg"');
      expect(content, file).toContain("# Outlyr");
      expect(content, file).toContain("docs/assets/outlyr-hero.png");
      expect(content, file).toContain("docs/assets/outlyr-board.png");
      expect(content, file).toContain("docs/assets/outlyr-insights.png");
      expect(content, file).toContain("README.fr.md");
      expect(content, file).toContain("README.zh-CN.md");
      expect(content, file).toContain(`## ${language}`);
      expect(content, file).not.toContain("\u2014");
      expect(content, file).not.toContain("__MD");
      expect((content.match(/```/g) ?? []).length % 2, file).toBe(0);
      const englishLines = readFileSync(join(root, "README.md"), "utf8").split("\n");
      const localizedLines = content.split("\n");
      expect(localizedLines.length, file).toBe(englishLines.length);
      englishLines.forEach((line, index) => {
        if (line.startsWith("|")) {
          expect(localizedLines[index].split("|").length, `${file}:${index + 1}`).toBe(line.split("|").length);
        }
        expect(markdownTargets(localizedLines[index]), `${file}:${index + 1}`).toEqual(markdownTargets(line));
      });
    }
  });

  it("ships the visual assets referenced by the README", () => {
    for (const asset of ["outlyr-hero.png", "outlyr-board.png", "outlyr-insights.png"]) {
      expect(existsSync(join(root, "docs", "assets", asset)), asset).toBe(true);
    }
  });
});
