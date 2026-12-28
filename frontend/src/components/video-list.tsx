"use client";

import * as React from "react";
import type { VideoItem } from "@yt-planner/shared";
import { ExternalLink } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { formatTimestamp } from "@/lib/format";

interface VideoListProps {
  videos: VideoItem[];
  completedIds: Set<string>;
  focusedIndex: number;
  playbackSpeed: number;
  onToggle: (videoId: string) => void;
  onFocusIndex: (index: number) => void;
}

export function VideoList({
  videos,
  completedIds,
  focusedIndex,
  playbackSpeed,
  onToggle,
  onFocusIndex,
}: VideoListProps) {
  if (videos.length === 0) {
    return (
      <div className="rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
        No playable videos found in this playlist.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2 text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
        <span>Videos ({videos.length})</span>
        <span className="hidden sm:inline font-mono-tabular">
          j/k navigate · x toggle
        </span>
      </div>

      <ul className="divide-y divide-[var(--border-hairline)]">
        {videos.map((video, idx) => {
          const isCompleted = completedIds.has(video.id);
          const isFocused = idx === focusedIndex;
          const scaledSeconds = video.durationSeconds / playbackSpeed;

          return (
            <li
              key={video.id}
              id={`video-row-${video.id}`}
              onClick={() => onFocusIndex(idx)}
              className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${
                isFocused ? "bg-[var(--bg-canvas)]" : "hover:bg-[var(--bg-canvas)]/60"
              }`}
            >
              <span className="w-7 shrink-0 text-right font-mono-tabular text-xs text-[var(--text-secondary)]">
                {idx + 1}
              </span>

              <Checkbox
                checked={isCompleted}
                onCheckedChange={() => onToggle(video.id)}
                aria-label={`Mark ${video.title} as ${isCompleted ? "unwatched" : "watched"}`}
              />

              <div className="min-w-0 flex-1">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex max-w-full items-center gap-1.5 text-sm font-medium transition-colors hover:text-[var(--accent)] ${
                    isCompleted
                      ? "text-[var(--text-secondary)] line-through"
                      : "text-[var(--text-primary)]"
                  }`}
                >
                  <span className="truncate">{video.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-70" />
                </a>
                <p className="truncate text-xs text-[var(--text-secondary)]">
                  {video.channelTitle}
                </p>
              </div>

              <span className="shrink-0 font-mono-tabular text-xs text-[var(--text-secondary)]">
                {formatTimestamp(scaledSeconds)}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
