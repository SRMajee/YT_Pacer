"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { extractPlaylistId } from "@yt-planner/shared";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigationProgress } from "@/components/navigation-progress";

const SAMPLE_PLAYLIST_ID = "PLBlnK6fEyqRgMCUAG0XRw78UA8qnv6jEx";

interface PlaylistInputProps {
  initialValue?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  compact?: boolean;
}

export function PlaylistInput({
  initialValue = "",
  inputRef,
  compact = false,
}: PlaylistInputProps) {
  const router = useRouter();
  const { startNavigation } = useNavigationProgress();
  const [isPending, startTransition] = React.useTransition();
  const [value, setValue] = React.useState(initialValue);
  const [error, setError] = React.useState<string | null>(null);
  const localInputRef = React.useRef<HTMLInputElement | null>(null);
  const resolvedRef = inputRef ?? localInputRef;

  React.useEffect(() => {
    if (inputRef) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (e.key === "/" && !isTyping) {
        e.preventDefault();
        resolvedRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [inputRef, resolvedRef]);

  const navigateToPlaylist = (id: string) => {
    startNavigation();
    startTransition(() => {
      router.push(`/p/${encodeURIComponent(id)}`);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractPlaylistId(value);
    if (!id) {
      setError("Enter a valid YouTube playlist URL, watch URL with list=, or playlist ID.");
      return;
    }
    setError(null);
    navigateToPlaylist(id);
  };

  const handleSample = () => {
    setError(null);
    navigateToPlaylist(SAMPLE_PLAYLIST_ID);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Input
            ref={resolvedRef}
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste YouTube playlist URL or ID (press / to focus)"
            aria-label="YouTube playlist URL or ID"
            className={compact ? "h-9 pr-8 font-mono-tabular text-xs" : "h-11 pr-10 text-sm"}
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono-tabular text-[10px] text-[var(--text-secondary)] sm:inline-block">
            /
          </kbd>
        </div>
        <Button type="submit" disabled={isPending} className={compact ? "h-9" : "h-11 px-5"}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <span>Analyze</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

      {error && (
        <p className="mt-2 text-xs text-[var(--accent)]" role="alert">
          {error}
        </p>
      )}

      {!compact && (
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={handleSample}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="h-3 w-3 text-[var(--accent)]" />
            <span>Try Sample Playlist (Computer Networks)</span>
          </button>
        </div>
      )}
    </div>
  );
}
