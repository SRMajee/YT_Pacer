import { cache } from "react";
import type { ApiErrorResponse, PlaylistResponse } from "@yt-planner/shared";

export type FetchPlaylistResult =
  | { ok: true; data: PlaylistResponse }
  | { ok: false; error: ApiErrorResponse["error"] };

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8787";

/**
 * Deduplicated per-request via React `cache()` so `generateMetadata` and
 * `/p/[playlistId]/page.tsx` share a single backend fetch per SSR render.
 */
export const fetchPlaylistSSR = cache(
  async (
    playlistId: string,
    customApiKey?: string
  ): Promise<FetchPlaylistResult> => {
    try {
      const url = new URL("/api/playlist", BACKEND_URL);
      url.searchParams.set("input", playlistId);

      const headers: HeadersInit = {};
      if (customApiKey?.trim()) {
        headers["X-YouTube-Api-Key"] = customApiKey.trim();
      }

      const res = await fetch(url.toString(), {
        cache: "no-store",
        headers,
      });

      const body = await res.json();
      if (!res.ok) {
        const err = (body as ApiErrorResponse)?.error ?? {
          code: "UPSTREAM_ERROR" as const,
          message: `Backend returned status ${res.status}.`,
        };
        return { ok: false, error: err };
      }

      return { ok: true, data: body as PlaylistResponse };
    } catch {
      return {
        ok: false,
        error: {
          code: "UPSTREAM_ERROR",
          message:
            "Could not reach the playlist API backend. Please ensure the backend server is running.",
        },
      };
    }
  }
);
