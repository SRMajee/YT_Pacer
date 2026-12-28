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
      title: "Playlist Not Found | YT Playlist Planner",
      description: "Unable to load YouTube playlist metadata.",
    };
  }

  const { playlist } = result.data;
  const duration = formatDurationHuman(playlist.totalDurationSeconds);
  const title = `${playlist.title} — ${duration} | YT Playlist Planner`;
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
            <Link href="/" className="text-sm font-semibold tracking-tight">
              YT Playlist Planner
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
