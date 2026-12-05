"use client";

import Link from "next/link";
import {
  Bookmark,
  BookOpen,
  ChartNoAxesColumn,
  Download,
  Flame,
  KeyRound,
  LayoutGrid,
  ListFilter,
  Search,
  ShieldCheck,
  TableProperties,
  Zap,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SearchFilters, SearchResponse, VideoAnalysis } from "@/lib/types";
import { DEFAULT_FILTERS, filterAndSort } from "@/lib/filters";
import { compactNumber, multiplier } from "@/lib/format";
import { downloadTextFile, videosToCsv } from "@/lib/export";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/outlyr/empty-state";
import { FilterPanel } from "@/components/outlyr/filter-panel";
import { OutlyrLogo } from "@/components/outlyr/logo";
import { MetricCard } from "@/components/outlyr/metric-card";
import { PatternRadar } from "@/components/outlyr/pattern-radar";
import { OpportunityMatrix } from "@/components/outlyr/opportunity-matrix";
import { ResultsTable } from "@/components/outlyr/results-table";
import { VideoCard } from "@/components/outlyr/video-card";
import { VideoDetailSheet } from "@/components/outlyr/video-detail-sheet";
import { ApiKeySetup } from "@/components/outlyr/api-key-setup";
import { LanguageSwitcher } from "@/components/outlyr/language-switcher";
import { useT } from "@/components/outlyr/i18n/provider";
import { trackTelemetry } from "@/lib/telemetry/client";

const quickNiches = [
  "creator systems",
  "AI automation",
  "personal finance",
  "fitness transformation",
  "saas build in public",
  "thumbnail design",
  "learning science",
];

const initialSaved: string[] = [];
const initialApiKey = "";

function neutralEvidenceFilters(filters: SearchFilters): SearchFilters {
  return {
    ...filters,
    subscriberMin: 0,
    subscriberMax: 1_000_000_000,
    minViews: 0,
    minMultiplier: 0,
    minEngagementRate: 0,
    durationMinSeconds: 0,
    durationMaxSeconds: 24 * 3600,
    exactOnly: false,
  };
}

function scanSignature(filters: SearchFilters): string {
  return JSON.stringify({
    q: filters.query,
    depth: filters.scanDepth,
    age: filters.maxAgeDays,
    language: filters.language,
    region: filters.region,
  });
}

function sortLabel(sort: SearchFilters["sort"], t: (key: string) => string): string {
  const labels: Record<SearchFilters["sort"], string> = {
    outlyrScore: t("Outlyr score"),
    multiplier: t("Multiplier"),
    viewsPerHour: t("Velocity"),
    engagementRate: t("Engagement"),
    views: t("Views"),
    publishedAt: t("Recency"),
    confidence: t("Confidence"),
  };
  return labels[sort];
}

export function OutlyrApp() {
  const { t } = useT();
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [queryInput, setQueryInput] = useState(DEFAULT_FILTERS.query);
  const [response, setResponse] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastSignature, setLastSignature] = useState(scanSignature(DEFAULT_FILTERS));
  const [selectedVideo, setSelectedVideo] = useState<VideoAnalysis | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [savedOnly, setSavedOnly] = useState(false);
  const [apiKey, setApiKey] = useLocalStorage("outlyr:youtube-api-key", initialApiKey);
  const [watchlist, setWatchlist] = useLocalStorage<string[]>("outlyr:watchlist", initialSaved);
  const abortRef = useRef<AbortController | null>(null);

  const updateFilters = useCallback((patch: Partial<SearchFilters>) => {
    setFilters((current) => ({ ...current, ...patch }));
  }, []);

  const runSearch = useCallback(async (nextFilters: SearchFilters) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const requestFilters = neutralEvidenceFilters(nextFilters);
      const headers: Record<string, string> = { "content-type": "application/json" };
      if (apiKey.trim()) headers["x-youtube-api-key"] = apiKey.trim();
      const result = await fetch("/api/search", {
        method: "POST",
        headers,
        body: JSON.stringify({ filters: requestFilters }),
        signal: controller.signal,
      });
      const payload = await result.json();
      if (!result.ok) {
        throw new Error(payload.hint ? `${payload.error}. ${payload.hint}` : payload.error ?? "Search failed");
      }
      const searchPayload = payload as SearchResponse;
      setResponse(searchPayload);
      setLastSignature(scanSignature(nextFilters));
      trackTelemetry("scan_completed", {
        mode: searchPayload.mode,
        depth: nextFilters.scanDepth,
        results: searchPayload.items.length,
        exactBaselines: searchPayload.meta.exactBaselines,
      });
    } catch (cause) {
      if (cause instanceof Error && cause.name !== "AbortError") {
        setError(cause.message);
        trackTelemetry("scan_failed", { depth: nextFilters.scanDepth });
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [apiKey]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void runSearch(DEFAULT_FILTERS), 0);
    return () => window.clearTimeout(timeout);
  }, [runSearch]);

  const scanDirty = scanSignature(filters) !== lastSignature;

  const videos = useMemo(() => {
    const base = response?.items ?? [];
    const filtered = filterAndSort(base, filters);
    if (!savedOnly) return filtered;
    return filtered.filter((video) => watchlist.includes(video.id));
  }, [filters, response, savedOnly, watchlist]);

  const summary = useMemo(() => {
    if (videos.length === 0) {
      return { count: 0, medianMultiplier: 0, topVelocity: 0, meanConfidence: 0 };
    }
    const multipliers = videos.map((video) => video.metrics.multiplier).sort((a, b) => a - b);
    return {
      count: videos.length,
      medianMultiplier: multipliers[Math.floor(multipliers.length / 2)] ?? 0,
      topVelocity: Math.max(...videos.map((video) => video.metrics.viewsPerHour)),
      meanConfidence: videos.reduce((sum, video) => sum + video.metrics.confidence, 0) / videos.length,
    };
  }, [videos]);

  const openVideo = useCallback((video: VideoAnalysis) => {
    setSelectedVideo(video);
    setSheetOpen(true);
    trackTelemetry("video_opened", {
      format: video.format,
      baseline: video.baseline.kind,
      scoreBand: video.metrics.outlyrScore >= 80 ? "80plus" : video.metrics.outlyrScore >= 60 ? "60to79" : "below60",
    });
  }, []);

  const toggleSaved = useCallback((id: string) => {
    setWatchlist((current) => {
      const saved = current.includes(id);
      trackTelemetry("watchlist_toggled", { action: saved ? "removed" : "saved" });
      return saved ? current.filter((item) => item !== id) : [...current, id];
    });
  }, [setWatchlist]);

  const submitSearch = useCallback((event?: React.FormEvent) => {
    event?.preventDefault();
    const next = { ...filters, query: queryInput.trim() || DEFAULT_FILTERS.query };
    setFilters(next);
    trackTelemetry("scan_submitted", {
      depth: next.scanDepth,
      format: next.format,
      customQuery: queryInput.trim() !== DEFAULT_FILTERS.query,
    });
    void runSearch(next);
  }, [filters, queryInput, runSearch]);

  const exportCsv = useCallback(() => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`outlyr-${stamp}.csv`, videosToCsv(videos), "text/csv;charset=utf-8");
    trackTelemetry("export_csv", { results: videos.length });
  }, [videos]);

  const exportJson = useCallback(() => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`outlyr-${stamp}.json`, JSON.stringify(videos, null, 2), "application/json");
    trackTelemetry("export_json", { results: videos.length });
  }, [videos]);

  const mode = response?.mode ?? "demo";

  return (
    <div className="outlyr-shell-bg min-h-screen">
      <div className="outlyr-grid pointer-events-none fixed inset-x-0 top-0 h-96" />
      <header className="sticky top-0 z-40 border-b border-white/8 bg-background/78 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label={t("Outlyr home")}><OutlyrLogo /></Link>
          <nav className="flex items-center gap-2">
            <Badge variant={mode === "live" ? "success" : "warning"} className="hidden sm:inline-flex">
              {mode === "live" ? t("live api") : t("demo mode")}
            </Badge>
            <LanguageSwitcher />
            <Link href="/telemetry" aria-label={t("Telemetry")} className="hidden rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground lg:inline-flex">
              {t("Telemetry")}
            </Link>
            <Link href="/methodology" aria-label={t("Methodology")} className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground sm:px-3">
              <BookOpen className="size-4 sm:hidden" />
              <span className="hidden sm:inline">{t("Methodology")}</span>
            </Link>
            <a href="https://github.com/aixisstudio/Outlyr" target="_blank" rel="noreferrer" className="hidden rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground md:inline-flex">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main className="relative mx-auto max-w-[1600px] px-4 pb-16 pt-6 sm:px-6">
        <section className="mb-6 overflow-hidden rounded-3xl border bg-card/78 panel-line">
          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_360px] lg:p-7">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="border border-primary/20 bg-primary/10 text-primary">{t("channel relative research")}</Badge>
                <Badge variant="outline">{t("Shorts + long form")}</Badge>
                <Badge variant="outline">{t("confidence aware")}</Badge>
              </div>
              <h1 className="max-w-4xl font-heading text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
                {t("Find videos that beat their channel, not just videos that look big.")}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                {t("Outlyr ranks public YouTube videos by relative lift, momentum, engagement and statistical evidence so you can copy the mechanism behind a breakout, never the video itself.")}
              </p>
              <form onSubmit={submitSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={queryInput}
                    onValueChange={(value) => setQueryInput(value)}
                    placeholder={t("Search a niche, topic, format or promise")}
                    className="h-12 pl-9 text-base sm:h-11"
                    aria-label={t("Search niche")}
                  />
                </div>
                <Button type="submit" size="xl" loading={loading} className="min-w-36">
                  {t("Scan outliers")}
                </Button>
              </form>
              <div className="mt-4 flex flex-wrap gap-2">
                {quickNiches.map((niche) => (
                  <button
                    key={niche}
                    type="button"
                    onClick={() => {
                      setQueryInput(niche);
                      const next = { ...filters, query: niche };
                      setFilters(next);
                      void runSearch(next);
                    }}
                    className="rounded-full border border-white/8 bg-white/[0.035] px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/35 hover:text-foreground"
                  >
                    {t(niche)}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/8 bg-black/18 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 font-heading font-bold"><KeyRound className="size-4 text-primary" /> {t("Data source")}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{t("Use a server key for public deployments, or validate a browser key for personal live scans.")}</p>
                </div>
                <Tabs value={filters.scanDepth} onValueChange={(value) => updateFilters({ scanDepth: value as SearchFilters["scanDepth"] })}>
                  <TabsList>
                    <TabsTab value="fast">{t("Fast")}</TabsTab>
                    <TabsTab value="deep">{t("Deep")}</TabsTab>
                  </TabsList>
                </Tabs>
              </div>
              <ApiKeySetup
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
                onApply={() => void runSearch(filters)}
                applying={loading}
              />
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/[0.035] p-3"><p className="font-mono text-lg font-semibold">{response?.meta.scannedVideos ?? 0}</p><p className="text-micro mt-1 text-muted-foreground">{t("scanned")}</p></div>
                <div className="rounded-xl bg-white/[0.035] p-3"><p className="font-mono text-lg font-semibold">{response?.meta.exactBaselines ?? 0}</p><p className="text-micro mt-1 text-muted-foreground">{t("exact")}</p></div>
                <div className="rounded-xl bg-white/[0.035] p-3"><p className="font-mono text-lg font-semibold">{response?.meta.quota.estimatedUnits ?? 0}</p><p className="text-micro mt-1 text-muted-foreground">{t("quota est.")}</p></div>
              </div>
              {response?.meta.warnings.map((warning) => (
                <p key={warning} className="mt-3 rounded-lg border border-amber-300/20 bg-amber-300/8 px-3 py-2 text-xs leading-5 text-amber-200">{t(warning)}</p>
              ))}
            </div>
          </div>
        </section>

        {scanDirty && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-primary">{t("Scan settings changed. Run a new scan when you are ready, evidence filters already update instantly.")}</p>
            <Button size="sm" onClick={() => void runSearch(filters)} loading={loading}>{t("Refresh scan")}</Button>
          </div>
        )}
        {error && (
          <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-red-200">{error}. {t("Demo data remains available if you remove the key.")}</div>
        )}

        <section className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label={t("Outliers in view")} value={compactNumber(summary.count)} detail={t("after every active filter")} icon={Flame} tone="signal" />
          <MetricCard label={t("Median lift")} value={multiplier(summary.medianMultiplier)} detail={t("channel baseline multiple")} icon={ChartNoAxesColumn} />
          <MetricCard label={t("Peak velocity")} value={`${compactNumber(Math.round(summary.topVelocity))}/h`} detail={t("fastest current result")} icon={Zap} tone="mint" />
          <MetricCard label={t("Mean confidence")} value={`${Math.round(summary.meanConfidence)}%`} detail={t("baseline evidence quality")} icon={ShieldCheck} />
        </section>

        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="hidden lg:block">
            <FilterPanel filters={filters} onChange={updateFilters} resultCount={videos.length} />
          </div>
          <details className="rounded-2xl border bg-card/82 lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 font-medium"><ListFilter className="size-4" /> {t("Filters")}, {t("{count} videos in view", { count: videos.length })}</summary>
            <FilterPanel filters={filters} onChange={updateFilters} resultCount={videos.length} />
          </details>

          <section className="min-w-0 space-y-6">
            <div className="panel-line flex flex-col gap-4 rounded-2xl border bg-card/82 p-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="font-heading text-xl font-bold">{t("Breakout board")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {loading ? t("Scanning evidence") : t("{count} ranked videos", { count: videos.length })} · {mode === "live" ? t("YouTube Data API") : t("synthetic demo set")}
                  {response?.meta.cacheHit ? ` · ${t("cache hit")}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant={savedOnly ? "secondary" : "outline"} size="sm" onClick={() => setSavedOnly((value) => !value)}>
                  <Bookmark /> {savedOnly ? t("Saved only") : t("Saved {count}", { count: watchlist.length })}
                </Button>
                <Select value={filters.sort} onValueChange={(value) => updateFilters({ sort: value as SearchFilters["sort"] })}>
                  <SelectTrigger className="w-40" aria-label={t("Sort results")}><SelectValue>{sortLabel(filters.sort, t)}</SelectValue></SelectTrigger>
                  <SelectPopup>
                    {(["outlyrScore", "multiplier", "viewsPerHour", "engagementRate", "views", "publishedAt", "confidence"] as const).map((value) => (
                      <SelectItem key={value} value={value}>{sortLabel(value, t)}</SelectItem>
                    ))}
                  </SelectPopup>
                </Select>
                <Tabs value={view} onValueChange={(value) => setView(value as "grid" | "table")}>
                  <TabsList>
                    <TabsTab value="grid" aria-label={t("Grid view")}><LayoutGrid className="size-4" /></TabsTab>
                    <TabsTab value="table" aria-label={t("Table view")}><TableProperties className="size-4" /></TabsTab>
                  </TabsList>
                </Tabs>
                <Button variant="outline" size="sm" onClick={exportCsv} disabled={videos.length === 0}><Download /> {t("CSV")}</Button>
                <Button variant="ghost" size="sm" onClick={exportJson} disabled={videos.length === 0}>{t("JSON")}</Button>
              </div>
            </div>

            {loading ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="rounded-2xl border bg-card/82 p-3">
                    <Skeleton className="aspect-video w-full rounded-xl" />
                    <Skeleton className="mt-4 h-5 w-11/12" />
                    <Skeleton className="mt-2 h-4 w-2/3" />
                    <div className="mt-4 grid grid-cols-4 gap-2"><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-12" /></div>
                  </div>
                ))}
              </div>
            ) : videos.length === 0 ? (
              <EmptyState onReset={() => updateFilters({ ...DEFAULT_FILTERS, query: filters.query })} />
            ) : view === "grid" ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {videos.map((video, index) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    priority={index < 3}
                    selected={selectedVideo?.id === video.id}
                    saved={watchlist.includes(video.id)}
                    onSelect={() => openVideo(video)}
                    onToggleSave={() => toggleSaved(video.id)}
                  />
                ))}
              </div>
            ) : (
              <ResultsTable videos={videos} selectedId={selectedVideo?.id} onSelect={openVideo} />
            )}

            {!loading && videos.length >= 4 && <OpportunityMatrix videos={videos} onSelectVideo={openVideo} />}
            {!loading && videos.length >= 4 && <PatternRadar videos={videos} onSelectVideo={openVideo} />}
          </section>
        </div>
      </main>

      <VideoDetailSheet
        video={selectedVideo}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        saved={selectedVideo ? watchlist.includes(selectedVideo.id) : false}
        onToggleSave={() => selectedVideo && toggleSaved(selectedVideo.id)}
        allVideos={response?.items ?? []}
        onSelectVideo={openVideo}
      />
    </div>
  );
}
