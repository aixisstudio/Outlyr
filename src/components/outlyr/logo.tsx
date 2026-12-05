import { cn } from "@/lib/utils";
import { useT } from "@/components/outlyr/i18n/provider";

export function OutlyrMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-9 items-center justify-center", className)}>
      <span className="absolute inset-0 rounded-xl border border-white/10 bg-[#080B16] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]" />
      <span className="absolute size-4 rounded-full border border-foreground/55" />
      <span className="absolute right-2 top-2 size-2.5 rounded-full bg-primary shadow-[0_0_18px_var(--signal)]" />
      <span className="absolute h-px w-4 rotate-[-42deg] translate-x-1.5 translate-y-[-2px] bg-primary" />
    </span>
  );
}

export function OutlyrLogo({ compact = false }: { compact?: boolean }) {
  const { t } = useT();
  return (
    <span className="inline-flex items-center gap-3">
      <OutlyrMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-lg font-bold tracking-tight">Outlyr</span>
          <span className="text-micro mt-1 text-muted-foreground">{t("signal scanner")}</span>
        </span>
      )}
    </span>
  );
}
