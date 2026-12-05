import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  detail?: string;
  icon: LucideIcon;
  tone?: "default" | "signal" | "mint" | "muted";
}) {
  return (
    <div className="panel-line rounded-2xl border bg-card/78 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-micro text-muted-foreground">{label}</p>
          <p className="mt-2 font-heading text-2xl font-bold tracking-tight tabular-nums">{value}</p>
        </div>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-xl border",
            tone === "signal" && "border-primary/35 bg-primary/12 text-primary",
            tone === "mint" && "border-mint/30 bg-mint/10 text-mint",
            tone === "default" && "border-white/10 bg-white/5 text-foreground",
            tone === "muted" && "border-white/8 bg-white/4 text-muted-foreground",
          )}
        >
          <Icon className="size-4" />
        </span>
      </div>
      {detail && <p className="mt-2 text-xs leading-5 text-muted-foreground">{detail}</p>}
    </div>
  );
}
