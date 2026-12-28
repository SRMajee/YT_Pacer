import type { VideoItem } from "@yt-planner/shared";
import { formatTimestamp } from "./format";

export function formatMarkdownChecklist(
  videos: VideoItem[],
  completedIds: Set<string>
): string {
  return videos
    .map((v) => {
      const check = completedIds.has(v.id) ? "x" : " ";
      const safeTitle = v.title.replace(/([\[\]])/g, "\\$1");
      const duration = formatTimestamp(v.durationSeconds);
      return `- [${check}] [${safeTitle}](${v.url}) (${duration})`;
    })
    .join("\n");
}
