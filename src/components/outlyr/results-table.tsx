"use client";

import { ExternalLink } from "lucide-react";
import type { VideoAnalysis } from "@/lib/types";
import { ageLabel, compactNumber, duration, multiplier, percent } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScoreBadge } from "@/components/outlyr/score-badge";
import { useT } from "@/components/outlyr/i18n/provider";

export function ResultsTable({
  videos,
  selectedId,
  onSelect,
}: {
  videos: VideoAnalysis[];
  selectedId?: string;
  onSelect: (video: VideoAnalysis) => void;
}) {
  const { t } = useT();
  return (
    <div className="panel-line overflow-hidden rounded-2xl border bg-card/82">
      <Table>
        <TableHeader>
          <TableRow className="border-white/8">
            <TableHead className="pl-4">{t("Video")}</TableHead>
            <TableHead>{t("Score")}</TableHead>
            <TableHead>{t("Multiplier")}</TableHead>
            <TableHead>{t("Views")}</TableHead>
            <TableHead>{t("VPH")}</TableHead>
            <TableHead>{t("Engagement")}</TableHead>
            <TableHead>{t("Channel")}</TableHead>
            <TableHead>{t("Format")}</TableHead>
            <TableHead>{t("Age")}</TableHead>
            <TableHead className="pr-4 text-right">{t("Open")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {videos.map((video) => (
            <TableRow
              key={video.id}
              className={cn(
                "cursor-pointer border-white/8",
                selectedId === video.id && "bg-primary/8",
              )}
              onClick={() => onSelect(video)}
            >
              <TableCell className="max-w-84 pl-4">
                <div className="py-1">
                  <div className="truncate font-medium text-foreground">{video.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{duration(video.durationSeconds)}</div>
                </div>
              </TableCell>
              <TableCell><ScoreBadge score={video.metrics.outlyrScore} /></TableCell>
              <TableCell className="font-mono font-semibold text-primary">{multiplier(video.metrics.multiplier)}</TableCell>
              <TableCell className="font-mono">{compactNumber(video.views)}</TableCell>
              <TableCell className="font-mono">{compactNumber(Math.round(video.metrics.viewsPerHour))}</TableCell>
              <TableCell className="font-mono">{percent(video.metrics.engagementRate)}</TableCell>
              <TableCell className="max-w-40">
                <div className="truncate">{video.channel.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{t("{count} subs", { count: compactNumber(video.channel.subscriberCount) })}</div>
              </TableCell>
              <TableCell className="uppercase text-xs text-muted-foreground">{t(video.format)}</TableCell>
              <TableCell className="text-muted-foreground">{ageLabel(video.metrics.ageDays)}</TableCell>
              <TableCell className="pr-4 text-right">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={t("Open {title} on YouTube", { title: video.title })}
                  className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/6 hover:text-foreground"
                  onClick={(event) => event.stopPropagation()}
                >
                  <ExternalLink className="size-4" />
                </a>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
