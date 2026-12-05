export const LANGS = ["en", "fr", "es", "de", "ru", "ja", "pt-BR", "zh-CN"] as const;
export type Locale = (typeof LANGS)[number];

export const LANG_NAMES: Record<Locale, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
  ru: "Русский",
  ja: "日本語",
  "pt-BR": "Português",
  "zh-CN": "中文",
};

export const DEFAULT_LOCALE: Locale = "en";
export const LANGUAGE_STORAGE_KEY = "outlyr_lang";

export type TranslationDictionary = Record<string, string>;
export type TranslationValues = Record<string, string | number>;

export function resolveLocale(savedLanguage: string | null, navigatorLanguage: string | null | undefined): Locale {
  if (savedLanguage && LANGS.includes(savedLanguage as Locale)) return savedLanguage as Locale;
  const nav = navigatorLanguage || DEFAULT_LOCALE;
  if (LANGS.includes(nav as Locale)) return nav as Locale;
  const bare = nav.split("-")[0];
  if (bare === "pt") return "pt-BR";
  if (bare === "zh") return "zh-CN";
  return LANGS.includes(bare as Locale) ? bare as Locale : DEFAULT_LOCALE;
}
