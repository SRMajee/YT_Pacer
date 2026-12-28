import type { VideoItem } from "@yt-planner/shared";
import { formatDurationHuman } from "./format.ts";

export interface StudyDayBin {
  dayIndex: number;
  dateStr: string; // YYYY-MM-DD
  weekdayLabel: string; // e.g. "Mon"
  videos: VideoItem[];
  totalScaledSeconds: number;
}

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/**
 * Greedily bins unchecked videos into daily blocks based on `dailyBudgetMinutes`
 * and `playbackSpeed`, skipping any weekdays not in `allowedWeekdays` (0=Sun..6=Sat).
 */
export function buildStudyPlan(
  uncheckedVideos: VideoItem[],
  dailyBudgetMinutes: number,
  startDateStr: string,
  playbackSpeed: number,
  allowedWeekdays: number[] = [0, 1, 2, 3, 4, 5, 6],
  includeToday: boolean = true
): StudyDayBin[] {
  if (uncheckedVideos.length === 0) return [];

  const allowedSet = new Set(
    allowedWeekdays.length > 0 ? allowedWeekdays : [0, 1, 2, 3, 4, 5, 6]
  );
  const budgetSeconds = Math.max(1, dailyBudgetMinutes) * 60;
  const speed = Math.max(0.25, playbackSpeed);
  const bins: StudyDayBin[] = [];

  let currentVideos: VideoItem[] = [];
  let currentSeconds = 0;
  let cursorDate = includeToday ? startDateStr : addDays(startDateStr, 1);

  const nextAllowedDate = (fromDate: string): string => {
    let candidate = fromDate;
    for (let i = 0; i < 7; i++) {
      if (allowedSet.has(getUtcWeekday(candidate))) {
        return candidate;
      }
      candidate = addDays(candidate, 1);
    }
    return fromDate;
  };

  const pushBin = () => {
    if (currentVideos.length === 0) return;
    const assignedDate = nextAllowedDate(cursorDate);
    const dayIndex = bins.length;
    bins.push({
      dayIndex,
      dateStr: assignedDate,
      weekdayLabel: WEEKDAY_LABELS[getUtcWeekday(assignedDate)],
      videos: currentVideos,
      totalScaledSeconds: Math.round(currentSeconds),
    });
    cursorDate = addDays(assignedDate, 1);
    currentVideos = [];
    currentSeconds = 0;
  };

  for (const video of uncheckedVideos) {
    const scaledSeconds = video.durationSeconds / speed;

    if (currentVideos.length > 0 && currentSeconds + scaledSeconds > budgetSeconds) {
      pushBin();
    }

    currentVideos.push(video);
    currentSeconds += scaledSeconds;

    if (currentSeconds >= budgetSeconds) {
      pushBin();
    }
  }

  pushBin();
  return bins;
}

function getUtcWeekday(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toIcsDate(dateStr: string): string {
  return dateStr.replace(/-/g, "");
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function formatDayDescription(
  bin: StudyDayBin,
  playbackSpeed: number
): string {
  const videoLines = bin.videos.map(
    (v, idx) =>
      `${idx + 1}. ${v.title} (${formatDurationHuman(v.durationSeconds / playbackSpeed)}) - ${v.url}`
  );
  return [
    `Playback Speed: ${playbackSpeed}x`,
    `Total Time: ${formatDurationHuman(bin.totalScaledSeconds)}`,
    "",
    ...videoLines,
  ].join("\n");
}

export function buildGoogleCalendarUrl(
  playlistTitle: string,
  bin: StudyDayBin,
  playbackSpeed: number
): string {
  const dtStart = toIcsDate(bin.dateStr);
  const dtEnd = toIcsDate(addDays(bin.dateStr, 1));
  const text = `Study Day ${bin.dayIndex + 1}: ${playlistTitle} (${formatDurationHuman(bin.totalScaledSeconds)})`;
  const details = formatDayDescription(bin, playbackSpeed);

  const url = new URL("https://calendar.google.com/calendar/render");
  url.searchParams.set("action", "TEMPLATE");
  url.searchParams.set("dates", `${dtStart}/${dtEnd}`);
  url.searchParams.set("text", text);
  url.searchParams.set("details", details);
  return url.toString();
}

/**
 * Generates an RFC 5545 compliant .ics calendar string with:
 * - CRLF (\r\n) line endings
 * - All-day events (VALUE=DATE) with exclusive DTEND (next calendar day)
 * - Escaped commas and newlines in DESCRIPTION
 * - Active playback speed included in DESCRIPTION
 */
export function generateStudyPlanIcs(
  playlistTitle: string,
  bins: StudyDayBin[],
  playbackSpeed: number
): string {
  const now = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//YT Playlist Planner//Study Plan//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];

  for (const bin of bins) {
    const dtStart = toIcsDate(bin.dateStr);
    const dtEnd = toIcsDate(addDays(bin.dateStr, 1));
    const summary = escapeIcsText(
      `Study Day ${bin.dayIndex + 1}: ${playlistTitle} (${formatDurationHuman(bin.totalScaledSeconds)})`
    );
    const rawDescription = formatDayDescription(bin, playbackSpeed);

    lines.push(
      "BEGIN:VEVENT",
      `UID:yt-planner-${dtStart}-day${bin.dayIndex + 1}@ytplanner.local`,
      `DTSTAMP:${now}`,
      `DTSTART;VALUE=DATE:${dtStart}`,
      `DTEND;VALUE=DATE:${dtEnd}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${escapeIcsText(rawDescription)}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}
