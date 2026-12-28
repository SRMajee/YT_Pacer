"use client";

import * as React from "react";
import Link from "next/link";
import type { PlaylistResponse } from "@yt-planner/shared";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PacingBar } from "@/components/pacing-bar";
import { PlaylistInput } from "@/components/playlist-input";
import { StickySummaryBar } from "@/components/sticky-summary-bar";
import { StudyPlanner } from "@/components/study-planner";
import { ThemeToggle } from "@/components/theme-toggle";
import { VideoList } from "@/components/video-list";
import { formatMarkdownChecklist } from "@/lib/markdown";
import { loadCompletedIds, saveCompletedIds } from "@/lib/storage";

interface PlaylistDashboardProps {
  data: PlaylistResponse;
}

export function PlaylistDashboard({ data }: PlaylistDashboardProps) {
  const { playlist, videos } = data;
  const [completedIds, setCompletedIds] = React.useState<Set<string>>(() => new Set());
  const [playbackSpeed, setPlaybackSpeed] = React.useState<number>(1);
  const [focusedIndex, setFocusedIndex] = React.useState<number>(0);
  const [copiedMarkdown, setCopiedMarkdown] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  // Hydrate non-linear progress from localStorage
  React.useEffect(() => {
    setCompletedIds(loadCompletedIds(playlist.id));
  }, [playlist.id]);

  const toggleVideo = React.useCallback(
    (videoId: string) => {
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (next.has(videoId)) {
          next.delete(videoId);
        } else {
          next.add(videoId);
        }
        saveCompletedIds(playlist.id, next);
        return next;
      });
    },
    [playlist.id]
  );

  const resetProgress = () => {
    const empty = new Set<string>();
    setCompletedIds(empty);
    saveCompletedIds(playlist.id, empty);
  };

  // Global keyboard shortcuts: / to focus input, j/k to navigate, x to toggle
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        inputRef.current?.focus();
        return;
      }

      if (isTyping || videos.length === 0) return;

      if (e.key === "j") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.min(videos.length - 1, prev + 1));
      } else if (e.key === "k") {
        e.preventDefault();
        setFocusedIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === "x") {
        e.preventDefault();
        const video = videos[focusedIndex];
        if (video) toggleVideo(video.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [videos, focusedIndex, toggleVideo]);

  const uncheckedVideos = React.useMemo(
    () => videos.filter((v) => !completedIds.has(v.id)),
    [videos, completedIds]
  );

  const remainingDurationSeconds = React.useMemo(
    () => uncheckedVideos.reduce((acc, v) => acc + v.durationSeconds, 0),
    [uncheckedVideos]
  );

  const handleCopyMarkdown = async () => {
    const md = formatMarkdownChecklist(videos, completedIds);
    try {
      await navigator.clipboard.writeText(md);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSelectVideoFromBar = (videoId: string, index: number) => {
    setFocusedIndex(index);
    const el = document.getElementById(`video-row-${videoId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="shrink-0 text-sm font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)]"
          >
            YT Playlist Planner
          </Link>
          <div className="hidden max-w-md flex-1 sm:block">
            <PlaylistInput inputRef={inputRef} compact />
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* Sticky Summary Bar */}
      <StickySummaryBar
        totalVideos={videos.length}
        completedCount={completedIds.size}
        unavailableCount={playlist.unavailableCount}
        totalDurationSeconds={playlist.totalDurationSeconds}
        remainingDurationSeconds={remainingDurationSeconds}
        playbackSpeed={playbackSpeed}
        onSpeedChange={setPlaybackSpeed}
        onCopyMarkdown={handleCopyMarkdown}
        copiedMarkdown={copiedMarkdown}
      />

      {/* Main Content */}
      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {/* Playlist Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
              {playlist.title}
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              {playlist.channelTitle} ·{" "}
              <span className="font-mono-tabular">{playlist.id}</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <StudyPlanner
              playlistTitle={playlist.title}
              uncheckedVideos={uncheckedVideos}
              playbackSpeed={playbackSpeed}
            />
            {completedIds.size > 0 && (
              <Button variant="ghost" size="sm" onClick={resetProgress}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </Button>
            )}
          </div>
        </div>

        {/* Truncation Notice */}
        {playlist.isTruncated && (
          <div className="flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span>
              Showing the first{" "}
              <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                {playlist.fetchedCount}
              </span>{" "}
              of{" "}
              <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
                {playlist.totalReportedCount}
              </span>{" "}
              videos (playlist cap).
            </span>
          </div>
        )}

        {/* Visual Pacing Bar */}
        <PacingBar
          videos={videos}
          completedIds={completedIds}
          averageDurationSeconds={playlist.averageDurationSeconds}
          playbackSpeed={playbackSpeed}
          onSelectVideo={handleSelectVideoFromBar}
        />

        {/* Video List */}
        <VideoList
          videos={videos}
          completedIds={completedIds}
          focusedIndex={focusedIndex}
          playbackSpeed={playbackSpeed}
          onToggle={toggleVideo}
          onFocusIndex={setFocusedIndex}
        />
      </main>
    </div>
  );
}
