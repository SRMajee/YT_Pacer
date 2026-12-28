import type { Metadata } from "next";
import Link from "next/link";
import { ErrorState } from "@/components/error-state";
import { PlaylistDashboard } from "@/components/playlist-dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { fetchPlaylistSSR } from "@/lib/api";
import { formatDurationHuman } from "@/lib/format";

interface PageProps {
  params: Promise<{ playlistId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { playlistId } = await params;
  const decodedId = decodeURIComponent(playlistId);
  const result = await fetchPlaylistSSR(decodedId);

  if (!result.ok) {
    return {
      title: "Playlist Not Found | YT Pacer",
      description: "Unable to load YouTube playlist metadata.",
    };
  }

  const { playlist } = result.data;
  const duration = formatDurationHuman(playlist.totalDurationSeconds);
  const title = `${playlist.title} — ${duration} | YT Pacer`;
  const description = `${playlist.fetchedCount} videos · ${duration} total · ${playlist.channelTitle}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      ...(playlist.thumbnailUrl ? { images: [playlist.thumbnailUrl] } : {}),
    },
  };
}

export default async function PlaylistPage({ params }: PageProps) {
  const { playlistId } = await params;
  const decodedId = decodeURIComponent(playlistId);
  const result = await fetchPlaylistSSR(decodedId);

  if (!result.ok) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link
              href="/"
              className="group flex shrink-0 flex-col text-sm font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)]"
            >
              <span>YT Pacer</span>
              <span className="mt-0.5 font-mono text-[10px] uppercase leading-none tracking-[0.14em] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
                HOME
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="px-4 py-16">
          <ErrorState code={result.error.code} message={result.error.message} />
        </main>
      </div>
    );
  }

  return <PlaylistDashboard data={result.data} />;
}
