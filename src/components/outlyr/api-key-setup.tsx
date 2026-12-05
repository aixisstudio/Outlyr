"use client";

import { Check, CircleHelp, ExternalLink, KeyRound, ShieldCheck, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { YouTubeKeyDiagnostic } from "@/lib/server/youtube-key";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/components/outlyr/i18n/provider";
import { trackTelemetry } from "@/lib/telemetry/client";

type ValidationState = YouTubeKeyDiagnostic & { key: string };

const setupSteps = [
  {
    label: "Create or select a Google Cloud project",
    href: "https://console.cloud.google.com/projectcreate",
  },
  {
    label: "Enable YouTube Data API v3",
    href: "https://console.cloud.google.com/apis/library/youtube.googleapis.com",
  },
  {
    label: "Create an API key in Credentials",
    href: "https://console.cloud.google.com/apis/credentials",
  },
];

function validationTone(status?: YouTubeKeyDiagnostic["status"]): "success" | "warning" | "error" | "outline" {
  if (status === "valid") return "success";
  if (status === "quota-exceeded" || status === "restricted") return "warning";
  if (!status) return "outline";
  return "error";
}

export function ApiKeySetup({
  apiKey,
  onApiKeyChange,
  onApply,
  applying,
}: {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  onApply: () => void;
  applying: boolean;
}) {
  const { t } = useT();
  const [serverConfigured, setServerConfigured] = useState<boolean | null>(null);
  const [validating, setValidating] = useState(false);
  const [validation, setValidation] = useState<ValidationState | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/youtube-key", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const payload = await response.json() as { serverConfigured?: boolean };
        setServerConfigured(Boolean(payload.serverConfigured));
      })
      .catch(() => setServerConfigured(false));
    return () => controller.abort();
  }, []);

  const validateKey = useCallback(async () => {
    const key = apiKey.trim();
    if (!key) return;
    setValidating(true);
    trackTelemetry("api_key_validation_started");
    try {
      const response = await fetch("/api/youtube-key", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ apiKey: key }),
      });
      const payload = await response.json() as YouTubeKeyDiagnostic;
      setValidation({ ...payload, key });
      trackTelemetry("api_key_validation_completed", { ok: payload.ok, status: payload.status });
    } catch {
      setValidation({
        key,
        ok: false,
        status: "network-error",
        title: "Validation unavailable",
        message: "The local validation endpoint could not be reached.",
        hint: "Check that the Outlyr server is running, then try again.",
      });
    } finally {
      setValidating(false);
    }
  }, [apiKey]);

  const currentValidation = validation?.key === apiKey.trim() ? validation : null;
  const tone = validationTone(currentValidation?.status);

  return (
    <div>
      <form className="key-setup-form mt-4" onSubmit={(event) => { event.preventDefault(); void validateKey(); }}>
        <Input
          type="password"
          value={apiKey}
          onValueChange={(value) => onApiKeyChange(value)}
          placeholder={t("YouTube API key")}
          aria-label={t("YouTube API key")}
          autoComplete="off"
          className="min-w-0 flex-1"
        />
        <div className="key-setup-actions">
          <Button type="submit" variant="secondary" loading={validating} disabled={!apiKey.trim()}>
            {t("Validate")}
          </Button>
          <Button type="button" variant="outline" onClick={onApply} loading={applying}>{t("Apply")}</Button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {serverConfigured === null ? (
          <Badge variant="outline">{t("checking server key")}</Badge>
        ) : serverConfigured ? (
          <Badge variant="success"><ShieldCheck /> {t("server key active")}</Badge>
        ) : (
          <Badge variant="outline">{t("no server key")}</Badge>
        )}
        {currentValidation && (
          <Badge variant={tone}>
            {currentValidation.ok ? <Check /> : <X />}
            {t(currentValidation.title).toLowerCase()}
          </Badge>
        )}
      </div>

      {serverConfigured === true && (
        <p className="mt-3 rounded-lg border border-mint/20 bg-mint/8 px-3 py-2 text-xs leading-5 text-mint">
          {t("A server-side key is configured and takes priority. Visitors can scan live without exposing or configuring a browser key.")}
        </p>
      )}

      {currentValidation && (
        <div
          className={cn(
            "mt-3 rounded-xl border px-3 py-3 text-xs leading-5",
            currentValidation.ok
              ? "border-mint/20 bg-mint/8 text-mint"
              : "border-amber-300/20 bg-amber-300/8 text-amber-100",
          )}
          role="status"
        >
          <p className="font-medium">{t(currentValidation.message)}</p>
          <p className="mt-1 opacity-86">{t(currentValidation.hint)}</p>
          {currentValidation.ok && (
            <Button variant="outline" size="sm" className="mt-3" onClick={onApply} loading={applying}>
              {t("Start live scan")}
            </Button>
          )}
        </div>
      )}

      <details className="group mt-3 rounded-xl border border-white/8 bg-white/[0.025]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          <span className="inline-flex items-center gap-2"><CircleHelp className="size-3.5 text-primary" /> {t("Guided setup and security")}</span>
          <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground/60 group-open:hidden">{t("open")}</span>
        </summary>
        <div className="border-t border-white/8 px-3 py-3">
          <ol className="space-y-2">
            {setupSteps.map((step, index) => (
              <li key={step.href} className="flex items-start gap-2.5 text-xs leading-5 text-muted-foreground">
                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-primary/12 font-mono text-[10px] text-primary">{index + 1}</span>
                <a href={step.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 underline-offset-4 transition-colors hover:text-foreground hover:underline">
                  {t(step.label)}
                  <ExternalLink className="size-3" />
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-3 rounded-lg bg-black/20 p-3 text-xs leading-5 text-muted-foreground">
            <p className="flex items-center gap-1.5 font-medium text-foreground/82"><KeyRound className="size-3.5 text-primary" /> {t("Recommended production setup")}</p>
            <p className="mt-1">{t("Set YOUTUBE_API_KEY in the server environment. Restrict the key to YouTube Data API v3. A browser key remains local to this browser, but a server key is better for a public deployment.")}</p>
          </div>
        </div>
      </details>
    </div>
  );
}
