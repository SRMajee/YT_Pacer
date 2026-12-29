import { PlaylistInput } from "@/components/playlist-input";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col bg-[var(--bg-canvas)] pt-12 text-[var(--text-primary)]">
      <header className="fixed inset-x-0 top-0 z-40 h-12 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4">
          <span className="text-sm font-semibold tracking-tight">
            YT Pacer
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-16">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              YouTube Playlist Length & Study Planner
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Calculate total duration at any playback speed, track non-linear
              progress locally, and export a daily `.ics` study schedule. Zero
              ads, zero login.
            </p>
          </div>

          <PlaylistInput />

          <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:grid-cols-3">
            <div>
              <span className="block font-medium text-[var(--text-primary)]">
                Non-linear Progress
              </span>
              Check off any video in any order; saved in localStorage.
            </div>
            <div>
              <span className="block font-medium text-[var(--text-primary)]">
                Visual Pacing Bar
              </span>
              Spot long lectures vs. short intros at a glance.
            </div>
            <div>
              <span className="block font-medium text-[var(--text-primary)]">
                .ics & Markdown Export
              </span>
              Bin remaining videos into daily calendar blocks.
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
