import { Skeleton } from "@/components/ui/skeleton";

export default function PlaylistLoading() {
  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-8 w-8" />
        </div>
      </div>

      <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex gap-6">
            <Skeleton className="h-9 w-28" />
            <Skeleton className="h-9 w-24" />
          </div>
          <Skeleton className="h-8 w-64" />
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-6">
        {/* Active status line + subtle animated progress bar */}
        <div className="space-y-2 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Fetching playlist items &amp; durations...</span>
            <span className="font-mono-tabular text-[11px]">YouTube Data API</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-hairline)]">
            <div className="animate-loading-bar h-full w-2/5 rounded-full bg-[var(--accent)]" />
          </div>
        </div>

        <div className="space-y-2">
          <Skeleton className="h-7 w-80" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-96 w-full" />
      </main>
    </div>
  );
}
