"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Activity, ArrowLeft, Globe2, MousePointerClick, RefreshCcw, ShieldCheck, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useT } from "@/components/outlyr/i18n/provider";
import type { TelemetrySummary, TelemetrySummaryItem } from "@/lib/telemetry/events";

function MetricCard({ label, value, hint, icon }: { label: string; value: number; hint: string; icon: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-card/70 p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="text-primary">{icon}</span>
      </div>
      <strong className="mt-3 block font-heading text-4xl font-black tracking-tight">{value.toLocaleString()}</strong>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{hint}</p>
    </section>
  );
}

function Distribution({ title, items }: { title: string; items: TelemetrySummaryItem[] }) {
  const { t } = useT();
  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <section className="rounded-2xl border border-white/10 bg-card/70 p-5">
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      <div className="mt-4 space-y-3">
        {items.length === 0 ? <p className="text-sm text-muted-foreground">{t("No telemetry yet")}</p> : items.map((item) => (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="min-w-0 truncate">{item.label}</span>
              <span className="font-mono text-muted-foreground">{item.count}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/8">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, item.count / max * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TelemetryDashboard() {
  const { t, locale } = useT();
  const [summary, setSummary] = useState<TelemetrySummary | null>(null);
  const [token, setToken] = useState("");
  const [needsToken, setNeedsToken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (adminToken = token) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/telemetry/summary", {
        headers: adminToken ? { authorization: `Bearer ${adminToken}` } : undefined,
        cache: "no-store",
      });
      if (response.status === 401) {
        setNeedsToken(true);
        setSummary(null);
        return;
      }
      if (!response.ok) throw new Error(`Telemetry summary failed with ${response.status}`);
      setNeedsToken(false);
      setSummary(await response.json() as TelemetrySummary);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [load]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-white/8 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" /> {t("Back to scanner")}
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{summary?.storage ?? "memory"}</Badge>
            <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
              <RefreshCcw className="size-4" /> {t("Refresh")}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="max-w-3xl">
          <Badge variant="secondary">{t("Private product analytics")}</Badge>
          <h1 className="mt-4 font-heading text-4xl font-black tracking-tight sm:text-5xl">{t("Telemetry command center")}</h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {t("Aggregate usage only. Outlyr does not store YouTube keys, raw search queries, video titles or precise IP addresses in product telemetry. Country is only coarse region data when supplied by the hosting platform.")}
          </p>
        </div>

        {needsToken ? (
          <section className="mt-8 max-w-xl rounded-2xl border border-white/10 bg-card/70 p-5">
            <h2 className="font-heading text-lg font-bold">{t("Admin access required")}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{t("Enter the TELEMETRY_ADMIN_TOKEN configured on the deployment.")}</p>
            <form className="mt-4 flex gap-2" onSubmit={(event) => { event.preventDefault(); void load(token); }}>
              <Input type="password" value={token} onValueChange={setToken} placeholder={t("Telemetry admin token")} aria-label={t("Telemetry admin token")} />
              <Button type="submit">{t("Unlock")}</Button>
            </form>
          </section>
        ) : error ? (
          <section className="mt-8 rounded-2xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">{error}</section>
        ) : summary ? (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard label={t("Total visitors")} value={summary.totalVisitors} hint={t("Unique browser profiles counted since collection started.")} icon={<Users className="size-5" />} />
              <MetricCard label={t("Visitors today")} value={summary.todayVisitors} hint={t("Unique browser profiles active during the current UTC day.")} icon={<Activity className="size-5" />} />
              <MetricCard label={t("Events today")} value={summary.todayEvents} hint={t("Consenting product interactions received today.")} icon={<MousePointerClick className="size-5" />} />
              <MetricCard label={t("Total events")} value={summary.totalEvents} hint={t("All consenting product interactions received.")} icon={<Globe2 className="size-5" />} />
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <Distribution title={t("Where users go")} items={summary.pages} />
              <Distribution title={t("What users do")} items={summary.actions} />
              <Distribution title={t("Interface languages")} items={summary.locales} />
              <Distribution title={t("User countries")} items={summary.countries} />
              <Distribution title={t("Scan depth mix")} items={summary.scanDepths} />
            </div>

            <section className="mt-6 rounded-2xl border border-white/10 bg-card/70 p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-bold">{t("Recent activity")}</h2>
                <Badge variant="outline"><ShieldCheck className="size-3" /> {t("anonymized")}</Badge>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                    <tr><th className="py-2 pr-4">{t("Time")}</th><th className="py-2 pr-4">{t("Action")}</th><th className="py-2 pr-4">{t("Page")}</th><th className="py-2 pr-4">{t("Language")}</th><th className="py-2 pr-4">{t("Metadata")}</th></tr>
                  </thead>
                  <tbody>
                    {summary.recentEvents.map((event, index) => (
                      <tr key={`${event.createdAt}-${index}`} className="border-t border-white/8">
                        <td className="py-2 pr-4 whitespace-nowrap text-muted-foreground">{new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric" }).format(new Date(event.createdAt))}</td>
                        <td className="py-2 pr-4 font-medium">{event.event}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{event.path}</td>
                        <td className="py-2 pr-4 text-muted-foreground">{event.locale}</td>
                        <td className="max-w-[260px] truncate py-2 pr-4 font-mono text-xs text-muted-foreground">{JSON.stringify(event.metadata)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {summary.recentEvents.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{t("No telemetry yet")}</p> : null}
              </div>
            </section>
          </>
        ) : (
          <p className="mt-10 text-sm text-muted-foreground">{t("Loading telemetry")}</p>
        )}
      </div>
    </main>
  );
}
