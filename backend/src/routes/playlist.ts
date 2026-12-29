import { Hono } from "hono";
import { extractPlaylistId } from "@yt-planner/shared";
import { AppError, YouTubeService } from "../services/youtube.js";
import type { CacheStore } from "../cache/cache-store.js";
import { KvCacheStore } from "../cache/kv-cache.js";
import { NoopCacheStore } from "../cache/noop-cache.js";

export interface BackendBindings {
  YOUTUBE_API_KEY?: string;
  MAX_VIDEOS?: string;
  PLAYLIST_CACHE?: KVNamespace;
}

export function createPlaylistRouter(cache?: CacheStore) {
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

    const requestCache =
      cache ??
      (c.env?.PLAYLIST_CACHE ? new KvCacheStore(c.env.PLAYLIST_CACHE) : new NoopCacheStore());

    const customApiKey = c.req.header("X-YouTube-Api-Key")?.trim();
    const apiKey = customApiKey || c.env?.YOUTUBE_API_KEY;
    const maxVideos = Number.parseInt(c.env?.MAX_VIDEOS ?? "500", 10) || 500;
    const service = new YouTubeService(apiKey, requestCache, maxVideos);

    if (requestCache instanceof NoopCacheStore || !apiKey) {
      const data = await service.getPlaylist(playlistId);
      c.header("X-Cache", "BYPASS");
      return c.json(data, 200);
    }

    const cacheKey = `playlist:v1:${playlistId}`;
    const cached = await requestCache.get(cacheKey);
    if (cached) {
      c.header("X-Cache", "HIT");
      return c.json(cached, 200);
    }

    const data = await service.getPlaylist(playlistId);
    c.header("X-Cache", "MISS");
    return c.json(data, 200);
  });

  return router;
}
