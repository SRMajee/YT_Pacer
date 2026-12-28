const PLAYLIST_ID_REGEX = /^[A-Za-z0-9_-]{10,64}$/;

/**
 * Extracts a YouTube playlist ID from a full playlist URL, a watch URL with `list=`,
 * or a raw playlist ID string. Returns `null` if no valid playlist ID is found.
 */
export function extractPlaylistId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Raw playlist ID check (e.g., PL..., UU..., LL..., OLAK5uy_...)
  if (!trimmed.includes("/") && !trimmed.includes("?") && !trimmed.includes("&")) {
    return PLAYLIST_ID_REGEX.test(trimmed) ? trimmed : null;
  }

  // Try parsing as URL (prepend https:// if user omitted scheme)
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    const host = url.hostname.toLowerCase();
    const isYouTubeHost =
      host === "youtube.com" ||
      host.endsWith(".youtube.com") ||
      host === "youtu.be" ||
      host === "youtube-nocookie.com" ||
      host.endsWith(".youtube-nocookie.com");

    if (!isYouTubeHost) return null;

    const listParam = url.searchParams.get("list")?.trim();
    if (listParam && PLAYLIST_ID_REGEX.test(listParam)) {
      return listParam;
    }
  } catch {
    return null;
  }

  return null;
}
