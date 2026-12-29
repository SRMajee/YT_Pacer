"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDurationHuman } from "@/lib/format";

const PRESET_SPEEDS = [1, 1.25, 1.5, 1.75, 2];

interface StickySummaryBarProps {
  totalVideos: number;
  completedCount: number;
  unavailableCount: number;
  totalDurationSeconds: number;
  remainingDurationSeconds: number;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  onCopyMarkdown: () => void;
  copiedMarkdown: boolean;
}

export function StickySummaryBar({
  totalVideos,
  completedCount,
  unavailableCount,
  totalDurationSeconds,
  remainingDurationSeconds,
  playbackSpeed,
  onSpeedChange,
  onCopyMarkdown,
  copiedMarkdown,
}: StickySummaryBarProps) {
  const [customSpeed, setCustomSpeed] = React.useState("");
  const [showCustom, setShowCustom] = React.useState(false);

  const percentComplete =
    totalVideos > 0 ? Math.round((completedCount / totalVideos) * 100) : 0;

  const scaledTotal = totalDurationSeconds / playbackSpeed;
  const scaledRemaining = remainingDurationSeconds / playbackSpeed;
  const avgSeconds = totalVideos > 0 ? totalDurationSeconds / totalVideos / playbackSpeed : 0;

  return (
    <div className="sticky top-12 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Key Metrics */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              Remaining
            </span>
            <span className="font-mono-tabular text-base font-semibold text-[var(--text-primary)]">
              {formatDurationHuman(scaledRemaining)}
            </span>
            <span className="ml-1.5 font-mono-tabular text-xs text-[var(--text-secondary)]">
              / {formatDurationHuman(scaledTotal)}
            </span>
          </div>

          <div>
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              Progress
            </span>
            <span className="font-mono-tabular text-sm font-medium text-[var(--text-primary)]">
              {completedCount}/{totalVideos} ({percentComplete}%)
            </span>
          </div>

          <div className="hidden sm:block">
            <span className="block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
              Avg Length
            </span>
            <span className="font-mono-tabular text-sm text-[var(--text-primary)]">
              {formatDurationHuman(avgSeconds)}
            </span>
          </div>

          {unavailableCount > 0 && (
            <div className="hidden md:block">
              <span className="block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                Unavailable
              </span>
              <span className="font-mono-tabular text-sm text-[var(--text-secondary)]">
                {unavailableCount} skipped
              </span>
            </div>
          )}
        </div>

        {/* Controls: Speed + Markdown Copy */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
            {PRESET_SPEEDS.map((speed) => {
              const active = !showCustom && playbackSpeed === speed;
              return (
                <button
                  key={speed}
                  type="button"
                  onClick={() => {
                    setShowCustom(false);
                    onSpeedChange(speed);
                  }}
                  className={`rounded px-2 py-1 font-mono-tabular text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-fg)] font-medium"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {speed}x
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowCustom((v) => !v)}
              className={`rounded px-2 py-1 font-mono-tabular text-xs transition-colors cursor-pointer ${
                showCustom
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] font-medium"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Custom
            </button>
          </div>

          {showCustom && (
            <input
              type="number"
              step="0.05"
              min="0.25"
              max="4"
              value={customSpeed}
              onChange={(e) => {
                setCustomSpeed(e.target.value);
                const parsed = Number.parseFloat(e.target.value);
                if (!Number.isNaN(parsed) && parsed >= 0.25 && parsed <= 4) {
                  onSpeedChange(parsed);
                }
              }}
              placeholder="1.4"
              aria-label="Custom playback speed"
              className="h-8 w-16 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono-tabular text-xs text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
          )}

          <Button variant="outline" size="sm" onClick={onCopyMarkdown}>
            {copiedMarkdown ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Markdown</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
