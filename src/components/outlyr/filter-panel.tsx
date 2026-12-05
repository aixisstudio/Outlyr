"use client";

import { RotateCcw, ShieldCheck } from "lucide-react";
import type { SearchFilters } from "@/lib/types";
import { DEFAULT_FILTERS } from "@/lib/filters";
import { compactNumber, duration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";

const languages = [
  ["any", "Any language"],
  ["en", "English"],
  ["fr", "French"],
  ["es", "Spanish"],
  ["pt", "Portuguese"],
  ["de", "German"],
  ["it", "Italian"],
  ["nl", "Dutch"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["hi", "Hindi"],
] as const;

const regions = [
  ["any", "Global"],
  ["US", "United States"],
  ["FR", "France"],
  ["GB", "United Kingdom"],
  ["CA", "Canada"],
  ["DE", "Germany"],
  ["BR", "Brazil"],
  ["IN", "India"],
  ["JP", "Japan"],
  ["AU", "Australia"],
] as const;

const ages = [
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
  [180, "6 months"],
  [365, "12 months"],
  [0, "All time"],
] as const;

function logValue(value: number): number {
  return Math.log10(Math.max(100, value));
}

function fromLogValue(value: number): number {
  return Math.round(10 ** value);
}

function FilterSection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-b border-white/8 px-5 py-5 last:border-b-0", className)}>
      <h3 className="text-micro mb-4 text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function SliderReadout({ label, value }: { label: string; value: string }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
      <span className="text-foreground/86">{label}</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{value}</span>
    </div>
  );
}

export function FilterPanel({
  filters,
  onChange,
  resultCount,
}: {
  filters: SearchFilters;
  onChange: (patch: Partial<SearchFilters>) => void;
  resultCount: number;
}) {
  const subscriberRange = [logValue(filters.subscriberMin), logValue(filters.subscriberMax)];
  const viewRange = Math.max(2, logValue(filters.minViews));
  const durationRange = [filters.durationMinSeconds, filters.durationMaxSeconds];

  return (
    <aside className="panel-line sticky top-[4.5rem] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl border bg-card/82 backdrop-blur">
      <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
        <div>
          <h2 className="font-heading text-base font-bold">Signal filters</h2>
          <p className="mt-1 text-xs text-muted-foreground">{resultCount} videos in view</p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Reset filters"
          onClick={() => onChange({ ...DEFAULT_FILTERS, query: filters.query })}
        >
          <RotateCcw />
        </Button>
      </div>

      <FilterSection title="Format">
        <Tabs
          value={filters.format}
          onValueChange={(value) => onChange({ format: value as SearchFilters["format"] })}
        >
          <TabsList className="w-full">
            <TabsTab value="all" className="flex-1">All</TabsTab>
            <TabsTab value="long" className="flex-1">Long</TabsTab>
            <TabsTab value="short" className="flex-1">Shorts</TabsTab>
          </TabsList>
        </Tabs>
      </FilterSection>

      <FilterSection title="Channel size">
        <SliderReadout
          label="Subscribers"
          value={`${compactNumber(filters.subscriberMin)} to ${compactNumber(filters.subscriberMax)}`}
        />
        <Slider
          value={subscriberRange}
          min={2}
          max={8}
          step={0.1}
          minStepsBetweenValues={0.2}
          onValueChange={(value) => {
            const range = Array.isArray(value) ? value : [value];
            onChange({
              subscriberMin: fromLogValue(range[0] ?? 2),
              subscriberMax: fromLogValue(range[1] ?? 8),
            });
          }}
          getAriaLabel={(index) => (index === 0 ? "Minimum subscribers" : "Maximum subscribers")}
        />
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {[
            ["Micro", 100, 10_000],
            ["Emerging", 10_000, 100_000],
            ["Established", 100_000, 1_000_000],
            ["Large", 1_000_000, 100_000_000],
          ].map(([label, min, max]) => (
            <button
              key={label}
              type="button"
              onClick={() => onChange({ subscriberMin: Number(min), subscriberMax: Number(max) })}
              className={cn(
                "rounded-lg border px-2 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground",
                filters.subscriberMin === min && filters.subscriberMax === max
                  ? "border-primary/50 bg-primary/12 text-primary"
                  : "border-white/8 bg-white/[0.03]",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Breakout evidence">
        <SliderReadout label="Minimum multiplier" value={`${filters.minMultiplier.toFixed(1)}x`} />
        <Slider
          value={filters.minMultiplier}
          min={0}
          max={25}
          step={0.5}
          onValueChange={(value) => onChange({ minMultiplier: Array.isArray(value) ? value[0] : value })}
          getAriaLabel={() => "Minimum outlier multiplier"}
        />
        <div className="mt-5">
          <SliderReadout label="Minimum views" value={compactNumber(filters.minViews)} />
          <Slider
            value={viewRange}
            min={2}
            max={8}
            step={0.1}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value;
              onChange({ minViews: fromLogValue(next) });
            }}
            getAriaLabel={() => "Minimum views"}
          />
        </div>
        <div className="mt-5">
          <SliderReadout label="Minimum engagement" value={`${filters.minEngagementRate.toFixed(1)}%`} />
          <Slider
            value={filters.minEngagementRate}
            min={0}
            max={12}
            step={0.25}
            onValueChange={(value) => onChange({ minEngagementRate: Array.isArray(value) ? value[0] : value })}
            getAriaLabel={() => "Minimum engagement rate"}
          />
        </div>
      </FilterSection>

      <FilterSection title="Time and length">
        <div className="grid gap-4">
          <div>
            <SliderReadout label="Published within" value={ages.find(([value]) => value === filters.maxAgeDays)?.[1] ?? `${filters.maxAgeDays} days`} />
            <Select
              value={filters.maxAgeDays}
              onValueChange={(value) => onChange({ maxAgeDays: Number(value) })}
            >
              <SelectTrigger aria-label="Published within">
                <SelectValue>{ages.find(([value]) => value === filters.maxAgeDays)?.[1] ?? `${filters.maxAgeDays} days`}</SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {ages.map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
          <div>
            <SliderReadout
              label="Duration"
              value={`${duration(filters.durationMinSeconds)} to ${duration(filters.durationMaxSeconds)}`}
            />
            <Slider
              value={durationRange}
              min={0}
              max={7200}
              step={30}
              minStepsBetweenValues={30}
              onValueChange={(value) => {
                const range = Array.isArray(value) ? value : [value];
                onChange({
                  durationMinSeconds: range[0] ?? 0,
                  durationMaxSeconds: range[1] ?? 7200,
                });
              }}
              getAriaLabel={(index) => (index === 0 ? "Minimum duration" : "Maximum duration")}
            />
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Market">
        <div className="grid gap-4">
          <div>
            <SliderReadout label="Language" value={languages.find(([value]) => value === filters.language)?.[1] ?? "Any"} />
            <Select
              value={filters.language}
              onValueChange={(value) => onChange({ language: String(value) })}
            >
              <SelectTrigger aria-label="Language">
                <SelectValue>{languages.find(([value]) => value === filters.language)?.[1] ?? "Any language"}</SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {languages.map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
          <div>
            <SliderReadout label="Region" value={regions.find(([value]) => value === filters.region)?.[1] ?? "Global"} />
            <Select
              value={filters.region}
              onValueChange={(value) => onChange({ region: String(value) })}
            >
              <SelectTrigger aria-label="Region">
                <SelectValue>{regions.find(([value]) => value === filters.region)?.[1] ?? "Global"}</SelectValue>
              </SelectTrigger>
              <SelectPopup>
                {regions.map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectPopup>
            </Select>
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Evidence quality">
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-white/8 bg-white/[0.03] p-3">
          <span>
            <span className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4 text-mint" />
              Exact baselines only
            </span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              Hide scores estimated from subscriber count.
            </span>
          </span>
          <Switch
            checked={filters.exactOnly}
            onCheckedChange={(checked) => onChange({ exactOnly: checked })}
            aria-label="Exact baselines only"
          />
        </label>
      </FilterSection>
    </aside>
  );
}
