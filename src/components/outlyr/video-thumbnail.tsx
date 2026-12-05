"use client";

import Image from "next/image";
import type { VideoAnalysis } from "@/lib/types";
import { duration } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useT } from "@/components/outlyr/i18n/provider";

function hashText(text: string): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

const palettes = [
  ["#FF7A3D", "#10172D", "#E9EDF5"],
  ["#51E0B8", "#0B1D24", "#E9EDF5"],
  ["#8AA7FF", "#111629", "#E9EDF5"],
  ["#F5C84C", "#201909", "#11131F"],
  ["#E66AA5", "#21101B", "#E9EDF5"],
];

export function VideoThumbnail({
  video,
  priority = false,
  className,
}: {
  video: VideoAnalysis;
  priority?: boolean;
  className?: string;
}) {
  const { t } = useT();
  const hash = hashText(video.id + video.title);
  const palette = palettes[hash % palettes.length];
  const initials = video.title
    .split(/\s+/)
    .filter((word) => /^[A-Za-z0-9]/.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  return (
    <div className={cn("subtle-noise relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-muted", className)}>
      {video.thumbnailUrl ? (
        <Image
          src={video.thumbnailUrl}
          alt=""
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
        />
      ) : (
        <div
          className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.025]"
          style={{
            background: `radial-gradient(circle at 78% 18%, ${palette[0]}55, transparent 28%), linear-gradient(135deg, ${palette[1]}, #070A13 72%)`,
          }}
        >
          <div className="absolute inset-x-6 bottom-5 top-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span
                className="flex size-10 items-center justify-center rounded-lg font-heading text-sm font-bold"
                style={{ backgroundColor: palette[0], color: palette[2] }}
              >
                {initials}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
                {t("demo signal")}
              </span>
            </div>
            <div>
              <div className="mb-3 flex h-8 items-end gap-1">
                {[38, 58, 34, 72, 48, 88, 62].map((height, index) => (
                  <span
                    key={index}
                    className="w-1.5 rounded-t-full"
                    style={{
                      height: `${(height + hash + index * 13) % 82 + 12}%`,
                      backgroundColor: index === 5 ? palette[0] : "rgba(255,255,255,0.2)",
                    }}
                  />
                ))}
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/48">
                  {t(video.topics[0] ?? "breakout pattern")}
                </p>
                <p className="mt-1 max-w-[92%] font-heading text-xl font-bold leading-tight text-white">
                  {video.metrics.multiplier.toFixed(video.metrics.multiplier >= 10 ? 0 : 1)}x {t("channel signal")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/72 to-transparent" />
      <span className="absolute bottom-2 right-2 rounded-md bg-black/78 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white">
        {duration(video.durationSeconds)}
      </span>
      <span className="absolute left-2 top-2 rounded-md border border-white/12 bg-black/58 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/82 backdrop-blur">
        {video.format === "short" ? t("Short") : t("Long")}
      </span>
    </div>
  );
}
