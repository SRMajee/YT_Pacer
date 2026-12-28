import { z } from "zod";

export const VideoItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  channelTitle: z.string(),
  position: z.number().int().nonnegative(),
  durationSeconds: z.number().int().nonnegative(),
  thumbnailUrl: z.string().nullable(),
  url: z.string().url(),
});

export const PlaylistMetadataSchema = z.object({
  id: z.string(),
  title: z.string(),
  channelTitle: z.string(),
  thumbnailUrl: z.string().nullable(),
  totalReportedCount: z.number().int().nonnegative(),
  fetchedCount: z.number().int().nonnegative(),
  unavailableCount: z.number().int().nonnegative(),
  isTruncated: z.boolean(),
  totalDurationSeconds: z.number().int().nonnegative(),
  averageDurationSeconds: z.number().int().nonnegative(),
});

export const PlaylistResponseSchema = z.object({
  playlist: PlaylistMetadataSchema,
  videos: z.array(VideoItemSchema),
});

export const ApiErrorCodeSchema = z.enum([
  "INVALID_INPUT",
  "PLAYLIST_NOT_FOUND",
  "PLAYLIST_PRIVATE",
  "QUOTA_EXCEEDED",
  "UPSTREAM_ERROR",
]);

export const ApiErrorResponseSchema = z.object({
  error: z.object({
    code: ApiErrorCodeSchema,
    message: z.string(),
  }),
});
