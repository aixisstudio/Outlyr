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

export function ResultsTable({
  videos,
  selectedId,
  onSelect,
}: {
  videos: VideoAnalysis[];
  selectedId?: string;
  onSelect: (video: VideoAnalysis) => void;
}) {
  return (
    <div className="panel-line overflow-hidden rounded-2xl border bg-card/82">
      <Table>
        <TableHeader>
          <TableRow className="border-white/8">
            <TableHead className="pl-4">Video</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Multiplier</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>VPH</TableHead>
            <TableHead>Engagement</TableHead>
            <TableHead>Channel</TableHead>
            <TableHead>Format</TableHead>
            <TableHead>Age</TableHead>
            <TableHead className="pr-4 text-right">Open</TableHead>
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
                <div className="mt-1 text-xs text-muted-foreground">{compactNumber(video.channel.subscriberCount)} subs</div>
              </TableCell>
              <TableCell className="uppercase text-xs text-muted-foreground">{video.format}</TableCell>
              <TableCell className="text-muted-foreground">{ageLabel(video.metrics.ageDays)}</TableCell>
              <TableCell className="pr-4 text-right">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Open ${video.title} on YouTube`}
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
