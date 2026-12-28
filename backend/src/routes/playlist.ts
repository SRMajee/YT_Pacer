import { Hono } from "hono";
import { extractPlaylistId } from "@yt-planner/shared";
import { AppError, YouTubeService } from "../services/youtube.js";
import type { CacheStore } from "../cache/cache-store.js";

export interface BackendBindings {
  YOUTUBE_API_KEY?: string;
  MAX_VIDEOS?: string;
}

export function createPlaylistRouter(cache: CacheStore) {
  const router = new Hono<{ Bindings: BackendBindings }>();

  router.get("/", async (c) => {
    const input = c.req.query("input") ?? "";
    const playlistId = extractPlaylistId(input);

    if (!playlistId) {
      throw new AppError(
        "INVALID_INPUT",
        400,
        "Please enter a valid YouTube playlist URL, watch URL with list=, or playlist ID."
      );
    }

    const maxVideos = Number.parseInt(c.env?.MAX_VIDEOS ?? "500", 10) || 500;
    const service = new YouTubeService(c.env?.YOUTUBE_API_KEY, cache, maxVideos);
    const data = await service.getPlaylist(playlistId);

    return c.json(data, 200);
  });

  return router;
}
