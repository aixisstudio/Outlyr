"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/outlyr/i18n/provider";
import {
  getTelemetryConsent,
  resetTelemetryIdentity,
  setTelemetryConsent,
  trackTelemetry,
} from "@/lib/telemetry/client";

export function TelemetryRuntime() {
  const pathname = usePathname();
  const { t } = useT();
  const [consent, setConsent] = useState<"accepted" | "declined" | null>("accepted");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setConsent(getTelemetryConsent());
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!loaded || consent !== "accepted") return;
    const timeout = window.setTimeout(() => trackTelemetry("page_view"), 30);
    return () => window.clearTimeout(timeout);
  }, [consent, loaded, pathname]);

  if (!loaded || consent !== null) return null;

  return (
    <aside className="fixed bottom-4 right-4 z-50 w-[min(24rem,calc(100vw-2rem))] rounded-2xl border border-white/10 bg-card/95 p-4 shadow-2xl backdrop-blur">
      <h2 className="font-heading text-sm font-bold">{t("Privacy-conscious analytics")}</h2>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {t("Outlyr can measure aggregate usage, pages and product actions without storing your YouTube key, searches or video titles. Accept to help improve the product.")}
      </p>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          onClick={() => {
            setTelemetryConsent("accepted");
            setConsent("accepted");
            trackTelemetry("telemetry_consent", { choice: "accepted" });
          }}
        >
          {t("Accept analytics")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetTelemetryIdentity();
            setTelemetryConsent("declined");
            setConsent("declined");
          }}
        >
          {t("Decline")}
        </Button>
      </div>
    </aside>
  );
}
