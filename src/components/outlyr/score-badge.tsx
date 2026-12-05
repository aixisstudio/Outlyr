import { cn } from "@/lib/utils";

export function scoreTone(score: number): string {
  if (score >= 80) return "text-primary border-primary/40 bg-primary/12";
  if (score >= 60) return "text-mint border-mint/35 bg-mint/10";
  if (score >= 40) return "text-amber-300 border-amber-300/30 bg-amber-300/10";
  return "text-muted-foreground border-white/10 bg-white/5";
}

export function ScoreBadge({ score, className }: { score: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 min-w-12 items-center justify-center rounded-full border px-2 font-mono text-xs font-semibold tabular-nums",
        scoreTone(score),
        className,
      )}
    >
      {Math.round(score)}
    </span>
  );
}

export function ConfidenceMeter({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/8">
        <span
          className="block h-full rounded-full bg-mint transition-all"
          style={{ width: `${Math.max(4, value)}%` }}
        />
      </span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{Math.round(value)}%</span>
    </span>
  );
}
