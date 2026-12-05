"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE,
  LANGUAGE_STORAGE_KEY,
  type Locale,
  type TranslationDictionary,
  type TranslationValues,
  resolveLocale,
} from "@/lib/i18n/config";
import en from "@/lib/i18n/locales/en";
import fr from "@/lib/i18n/locales/fr";
import es from "@/lib/i18n/locales/es";
import de from "@/lib/i18n/locales/de";
import ru from "@/lib/i18n/locales/ru";
import ja from "@/lib/i18n/locales/ja";
import ptBR from "@/lib/i18n/locales/pt-BR";
import zhCN from "@/lib/i18n/locales/zh-CN";
import { setFormatLocale } from "@/lib/format";

const DICTS: Record<Locale, TranslationDictionary> = {
  en,
  fr,
  es,
  de,
  ru,
  ja,
  "pt-BR": ptBR,
  "zh-CN": zhCN,
};

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: TranslationValues) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectLocale(): Locale {
  try {
    return resolveLocale(window.localStorage.getItem(LANGUAGE_STORAGE_KEY), navigator.language);
  } catch {
    return DEFAULT_LOCALE;
  }
}

function interpolate(template: string, values?: TranslationValues): string {
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? `{${name}}`));
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const timeout = window.setTimeout(() => setLocaleState(detectLocale()), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    setFormatLocale(locale);
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLocale);
    setLocaleState(nextLocale);
  }, []);

  const t = useCallback((key: string, values?: TranslationValues) => {
    const dictionary = DICTS[locale] ?? en;
    const template = dictionary[key] ?? en[key] ?? key;
    return interpolate(template, values);
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useT must be used inside I18nProvider");
  return context;
}
