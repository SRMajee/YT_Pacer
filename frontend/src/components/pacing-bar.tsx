"use client";

import * as React from "react";
import type { VideoItem } from "@yt-planner/shared";
import { formatTimestamp } from "@/lib/format";

interface PacingBarProps {
  videos: VideoItem[];
  completedIds: Set<string>;
  averageDurationSeconds: number;
  playbackSpeed: number;
  onSelectVideo: (videoId: string, index: number) => void;
}

export function PacingBar({
  videos,
  completedIds,
  averageDurationSeconds,
  playbackSpeed,
  onSelectVideo,
}: PacingBarProps) {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);

  if (videos.length === 0) return null;

  const maxDuration = Math.max(...videos.map((v) => v.durationSeconds), 1);
  const anomalyThreshold = Math.max(averageDurationSeconds * 1.8, 1800);
  const hoveredVideo = hoveredIndex !== null ? videos[hoveredIndex] : null;

  return (
    <section className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          Visual Pacing
        </span>
        <div className="min-h-[18px] text-xs text-[var(--text-secondary)]">
          {hoveredVideo ? (
            <span className="font-mono-tabular text-[var(--text-primary)]">
              #{hoveredIndex! + 1} · {hoveredVideo.title.slice(0, 56)}
              {hoveredVideo.title.length > 56 ? "…" : ""} (
              {formatTimestamp(hoveredVideo.durationSeconds / playbackSpeed)})
            </span>
          ) : (
            <span>Hover a bar to inspect · Click to jump</span>
          )}
        </div>
      </div>

      <div
        className="scrollbar-hairline flex h-12 items-end gap-[2px] overflow-x-auto pb-1.5"
        onMouseLeave={() => setHoveredIndex(null)}
        role="group"
        aria-label="Playlist video duration pacing chart"
      >
        {videos.map((video, idx) => {
          const isCompleted = completedIds.has(video.id);
          const isAnomaly = video.durationSeconds >= anomalyThreshold;
          const heightPct = Math.max(12, Math.round((video.durationSeconds / maxDuration) * 100));

          let barColor = "bg-[var(--text-primary)]/70 hover:bg-[var(--accent)]";
          if (isCompleted) {
            barColor = "bg-[var(--success)]/35 hover:bg-[var(--success)]/65";
          } else if (isAnomaly) {
            barColor = "bg-[var(--accent)]/85 hover:bg-[var(--accent)]";
          }

          return (
            <button
              key={video.id}
              type="button"
              onMouseEnter={() => setHoveredIndex(idx)}
              onFocus={() => setHoveredIndex(idx)}
              onClick={() => onSelectVideo(video.id, idx)}
              style={{ height: `${heightPct}%` }}
              aria-label={`Jump to video ${idx + 1}: ${video.title}`}
              className={`min-w-[4px] flex-1 rounded-t-[2px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] ${barColor}`}
            />
          );
        })}
      </div>
    </section>
  );
}
