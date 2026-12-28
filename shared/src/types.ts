import type { z } from "zod";
import type {
  ApiErrorCodeSchema,
  ApiErrorResponseSchema,
  PlaylistMetadataSchema,
  PlaylistResponseSchema,
  VideoItemSchema,
} from "./schemas";

export type VideoItem = z.infer<typeof VideoItemSchema>;
export type PlaylistMetadata = z.infer<typeof PlaylistMetadataSchema>;
export type PlaylistResponse = z.infer<typeof PlaylistResponseSchema>;
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;
export type ApiErrorResponse = z.infer<typeof ApiErrorResponseSchema>;
