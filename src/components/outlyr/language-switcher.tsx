"use client";

import { Globe } from "lucide-react";
import { LANG_NAMES, LANGS, type Locale } from "@/lib/i18n/config";
import { useT } from "@/components/outlyr/i18n/provider";
import { trackTelemetry } from "@/lib/telemetry/client";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useT();
  return (
    <Select value={locale} onValueChange={(value) => { setLocale(value as Locale); trackTelemetry("language_changed", { locale: String(value) }); }}>
      <SelectTrigger className="w-32" aria-label={t("Interface language")}>
        <Globe className="size-3.5 text-muted-foreground" />
        <SelectValue>{LANG_NAMES[locale]}</SelectValue>
      </SelectTrigger>
      <SelectPopup>
        {LANGS.map((language) => (
          <SelectItem key={language} value={language}>{LANG_NAMES[language]}</SelectItem>
        ))}
      </SelectPopup>
    </Select>
  );
}
