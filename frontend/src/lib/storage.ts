const STORAGE_PREFIX = "yt-planner:progress:";

export function loadCompletedIds(playlistId: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${playlistId}`);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === "string"));
    }
    return new Set();
  } catch {
    return new Set();
  }
}

export function saveCompletedIds(playlistId: string, ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${STORAGE_PREFIX}${playlistId}`,
      JSON.stringify(Array.from(ids))
    );
  } catch {
    // Ignore quota/storage errors
  }
}
