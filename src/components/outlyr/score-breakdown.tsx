import type { VideoAnalysis } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT } from "@/components/outlyr/i18n/provider";

const labels = [
  ["multiplier", "Channel lift", "45%"],
  ["momentum", "Momentum", "20%"],
  ["engagement", "Engagement", "15%"],
  ["recency", "Recency", "10%"],
  ["leverage", "Audience leverage", "10%"],
] as const;

export function ScoreBreakdown({ video }: { video: VideoAnalysis }) {
  const { t } = useT();
  return (
    <div className="space-y-3">
      {labels.map(([key, label, weight]) => {
        const value = video.metrics.componentScores[key];
        return (
          <div key={key}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-muted-foreground">
                {t(label)} <span className="text-muted-foreground/60">· {weight}</span>
              </span>
              <span className="font-mono font-medium tabular-nums">{Math.round(value)}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  key === "multiplier" ? "bg-primary" : key === "engagement" ? "bg-mint" : "bg-foreground/55",
                )}
                style={{ width: `${Math.max(3, value)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
