import { Radar, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/outlyr/i18n/provider";

export function EmptyState({ onReset }: { onReset: () => void }) {
  const { t } = useT();
  return (
    <div className="panel-line flex min-h-88 flex-col items-center justify-center rounded-2xl border border-dashed bg-card/62 px-6 py-14 text-center">
      <div className="relative mb-5 flex size-16 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10">
        <Radar className="size-7 text-primary" />
        <span className="absolute right-3 top-3 size-2 rounded-full bg-primary" />
      </div>
      <h3 className="font-heading text-xl font-bold">{t("No outliers match this slice")}</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {t("Loosen one constraint at a time. Start with the multiplier, then widen the channel range or the publication window.")}
      </p>
      <Button variant="outline" className="mt-6" onClick={onReset}>
        <RotateCcw />
        {t("Reset evidence filters")}
      </Button>
    </div>
  );
}
