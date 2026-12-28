import type { ApiErrorCode, PlaylistResponse, VideoItem } from "@yt-planner/shared";
import type { CacheStore } from "../cache/cache-store.js";
import { parseIsoDuration } from "../utils/duration.js";
import { SAMPLE_PLAYLIST_FIXTURE, SAMPLE_PLAYLIST_ID } from "./sample-fixture.js";

const YT_API_BASE = "https://www.googleapis.com/youtube/v3";
const PLAYLIST_CACHE_TTL_SECONDS = 6 * 60 * 60; // 6 hours
const VIDEO_CACHE_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days

export class AppError extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    public readonly status: 400 | 403 | 404 | 429 | 502,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

interface CachedVideoMeta {
  id: string;
  title: string;
  channelTitle: string;
  durationSeconds: number;
  thumbnailUrl: string | null;
}

export class YouTubeService {
  constructor(
    private readonly apiKey: string | undefined,
    private readonly cache: CacheStore,
    private readonly maxVideos: number = 500
  ) {}

  async getPlaylist(playlistId: string): Promise<PlaylistResponse> {
    if (!this.apiKey) {
      if (playlistId === SAMPLE_PLAYLIST_ID) {
        return SAMPLE_PLAYLIST_FIXTURE;
      }
      throw new AppError(
        "UPSTREAM_ERROR",
        502,
        "YOUTUBE_API_KEY is not configured on the backend."
      );
    }

    const cacheKey = `playlist:${playlistId}`;
    const cached = await this.cache.get<PlaylistResponse>(cacheKey);
    if (cached) {
      return cached;
    }

    // 1. Fetch playlist metadata
    const playlistMeta = await this.fetchPlaylistMetadata(playlistId);

    // 2. Paginate playlistItems.list up to maxVideos
    const { videoRefs, unavailableCount } = await this.fetchPlaylistItems(playlistId);

    // 3. Batch fetch video details (with video-level cache)
    const videoIds = videoRefs.map((v) => v.id);
    const videoDetailsMap = await this.fetchVideosBatched(videoIds);

    const videos: VideoItem[] = [];
    let resolvedUnavailable = unavailableCount;

    for (const ref of videoRefs) {
      const detail = videoDetailsMap.get(ref.id);
      if (!detail) {
        resolvedUnavailable += 1;
        continue;
      }
      videos.push({
        id: detail.id,
        title: detail.title,
        channelTitle: detail.channelTitle,
        position: ref.position,
        durationSeconds: detail.durationSeconds,
        thumbnailUrl: detail.thumbnailUrl,
        url: `https://www.youtube.com/watch?v=${detail.id}&list=${playlistId}`,
      });
    }

    const totalDurationSeconds = videos.reduce((acc, v) => acc + v.durationSeconds, 0);
    const averageDurationSeconds =
      videos.length > 0 ? Math.round(totalDurationSeconds / videos.length) : 0;

    const fetchedCount = videoRefs.length;
    const result: PlaylistResponse = {
      playlist: {
        id: playlistId,
        title: playlistMeta.title,
        channelTitle: playlistMeta.channelTitle,
        thumbnailUrl: playlistMeta.thumbnailUrl,
        totalReportedCount: playlistMeta.totalReportedCount,
        fetchedCount,
        unavailableCount: resolvedUnavailable,
        isTruncated: playlistMeta.totalReportedCount > fetchedCount,
        totalDurationSeconds,
        averageDurationSeconds,
      },
      videos,
    };

    await this.cache.set(cacheKey, result, PLAYLIST_CACHE_TTL_SECONDS);
    return result;
  }

  private async fetchYouTubeJson<T>(endpoint: string, params: Record<string, string>): Promise<T> {
    const url = new URL(`${YT_API_BASE}/${endpoint}`);
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
    url.searchParams.set("key", this.apiKey!);

    let res: Response;
    try {
      res = await fetch(url.toString());
    } catch {
      throw new AppError("UPSTREAM_ERROR", 502, "Failed to reach YouTube Data API.");
    }

    if (!res.ok) {
      let reason = "";
      try {
        const errBody = (await res.json()) as {
          error?: { errors?: Array<{ reason?: string }>; message?: string };
        };
        reason = errBody.error?.errors?.[0]?.reason ?? "";
      } catch {
        // ignore JSON parse failure
      }

      if (res.status === 403) {
        if (reason === "quotaExceeded" || reason === "dailyLimitExceeded") {
          throw new AppError(
            "QUOTA_EXCEEDED",
            429,
            "YouTube API daily quota exceeded. Please try again later."
          );
        }
        throw new AppError(
          "PLAYLIST_PRIVATE",
          403,
          "This playlist is private or restricted."
        );
      }
      if (res.status === 404) {
        throw new AppError("PLAYLIST_NOT_FOUND", 404, "Playlist not found.");
      }
      throw new AppError(
        "UPSTREAM_ERROR",
        502,
        `YouTube API returned status ${res.status}.`
      );
    }

    return (await res.json()) as T;
  }

  private async fetchPlaylistMetadata(playlistId: string) {
    interface PlaylistsListResponse {
      items?: Array<{
        snippet?: {
          title?: string;
          channelTitle?: string;
          thumbnails?: { medium?: { url?: string }; default?: { url?: string } };
        };
        contentDetails?: { itemCount?: number };
      }>;
    }

    const data = await this.fetchYouTubeJson<PlaylistsListResponse>("playlists", {
      part: "snippet,contentDetails",
      id: playlistId,
      fields:
        "items(snippet(title,channelTitle,thumbnails(medium/url,default/url)),contentDetails/itemCount)",
    });

    const item = data.items?.[0];
    if (!item) {
      throw new AppError("PLAYLIST_NOT_FOUND", 404, "Playlist not found or is private.");
    }

    return {
      title: item.snippet?.title ?? "Untitled Playlist",
      channelTitle: item.snippet?.channelTitle ?? "Unknown Channel",
      thumbnailUrl:
        item.snippet?.thumbnails?.medium?.url ??
        item.snippet?.thumbnails?.default?.url ??
        null,
      totalReportedCount: item.contentDetails?.itemCount ?? 0,
    };
  }

  private async fetchPlaylistItems(playlistId: string) {
    interface PlaylistItemsResponse {
      nextPageToken?: string;
      items?: Array<{
        snippet?: {
          position?: number;
          title?: string;
          resourceId?: { videoId?: string };
        };
      }>;
    }

    const videoRefs: Array<{ id: string; position: number }> = [];
    let unavailableCount = 0;
    let pageToken: string | undefined;

    while (videoRefs.length + unavailableCount < this.maxVideos) {
      const remaining = this.maxVideos - (videoRefs.length + unavailableCount);
      const maxResults = Math.min(50, remaining);

      const params: Record<string, string> = {
        part: "snippet",
        playlistId,
        maxResults: String(maxResults),
        fields: "nextPageToken,items(snippet(position,title,resourceId/videoId))",
      };
      if (pageToken) {
        params.pageToken = pageToken;
      }

      const data = await this.fetchYouTubeJson<PlaylistItemsResponse>("playlistItems", params);
      const items = data.items ?? [];

      for (const item of items) {
        const videoId = item.snippet?.resourceId?.videoId;
        const title = item.snippet?.title;
        if (!videoId || title === "Private video" || title === "Deleted video") {
          unavailableCount += 1;
          continue;
        }
        videoRefs.push({
          id: videoId,
          position: item.snippet?.position ?? videoRefs.length,
        });
      }

      if (!data.nextPageToken || items.length === 0) {
        break;
      }
      pageToken = data.nextPageToken;
    }

    return { videoRefs, unavailableCount };
  }

  private async fetchVideosBatched(videoIds: string[]): Promise<Map<string, CachedVideoMeta>> {
    const result = new Map<string, CachedVideoMeta>();
    if (videoIds.length === 0) return result;

    const cacheKeys = videoIds.map((id) => `video:${id}`);
    const cachedMap = await this.cache.mget<CachedVideoMeta>(cacheKeys);

    const missingIds: string[] = [];
    for (const id of videoIds) {
      const cached = cachedMap[`video:${id}`];
      if (cached) {
        result.set(id, cached);
      } else {
        missingIds.push(id);
      }
    }

    interface VideosListResponse {
      items?: Array<{
        id?: string;
        snippet?: {
          title?: string;
          channelTitle?: string;
          thumbnails?: { medium?: { url?: string }; default?: { url?: string } };
        };
        contentDetails?: { duration?: string };
      }>;
    }

    const toCache: Array<{ key: string; value: CachedVideoMeta; ttlSeconds: number }> = [];

    for (let i = 0; i < missingIds.length; i += 50) {
      const batch = missingIds.slice(i, i + 50);
      const data = await this.fetchYouTubeJson<VideosListResponse>("videos", {
        part: "snippet,contentDetails",
        id: batch.join(","),
        fields:
          "items(id,snippet(title,channelTitle,thumbnails(medium/url,default/url)),contentDetails/duration)",
      });

      for (const item of data.items ?? []) {
        if (!item.id) continue;
        const meta: CachedVideoMeta = {
          id: item.id,
          title: item.snippet?.title ?? "Untitled Video",
          channelTitle: item.snippet?.channelTitle ?? "Unknown Channel",
          durationSeconds: parseIsoDuration(item.contentDetails?.duration),
          thumbnailUrl:
            item.snippet?.thumbnails?.medium?.url ??
            item.snippet?.thumbnails?.default?.url ??
            null,
        };
        result.set(item.id, meta);
        toCache.push({
          key: `video:${item.id}`,
          value: meta,
          ttlSeconds: VIDEO_CACHE_TTL_SECONDS,
        });
      }
    }

    if (toCache.length > 0) {
      await this.cache.mset(toCache);
    }

    return result;
  }
}
