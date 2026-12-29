"use client";

import * as React from "react";
import type { VideoItem } from "@yt-planner/shared";
import { Calendar, Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  buildGoogleCalendarUrl,
  buildStudyPlan,
  generateStudyPlanIcs,
} from "@/lib/ics";
import { formatDurationHuman } from "@/lib/format";

interface StudyPlannerProps {
  playlistTitle: string;
  uncheckedVideos: VideoItem[];
  playbackSpeed: number;
}

const WEEKDAYS = [
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
  { day: 6, label: "Sat" },
  { day: 0, label: "Sun" },
] as const;

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatVideoRange(videos: VideoItem[]): string {
  if (videos.length === 0) return "";
  const first = videos[0].position + 1;
  const last = videos[videos.length - 1].position + 1;
  return first === last ? `#${first}` : `#${first}–#${last}`;
}

export function StudyPlanner({
  playlistTitle,
  uncheckedVideos,
  playbackSpeed,
}: StudyPlannerProps) {
  const [dailyMinutes, setDailyMinutes] = React.useState(45);
  const [startDate, setStartDate] = React.useState(getTodayDateString);
  const [allowedWeekdays, setAllowedWeekdays] = React.useState<number[]>([
    0, 1, 2, 3, 4, 5, 6,
  ]);
  const [includeToday, setIncludeToday] = React.useState(true);

  const toggleWeekday = (day: number) => {
    setAllowedWeekdays((prev) => {
      if (prev.includes(day)) {
        if (prev.length === 1) return prev; // at least 1 day required
        return prev.filter((d) => d !== day);
      }
      return [...prev, day];
    });
  };

  const bins = React.useMemo(
    () =>
      buildStudyPlan(
        uncheckedVideos,
        dailyMinutes,
        startDate,
        playbackSpeed,
        allowedWeekdays,
        includeToday
      ),
    [uncheckedVideos, dailyMinutes, startDate, playbackSpeed, allowedWeekdays, includeToday]
  );

  const handleDownloadIcs = () => {
    if (bins.length === 0) return;
    const icsContent = generateStudyPlanIcs(playlistTitle, bins, playbackSpeed);
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "study-plan.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const finishDate = bins.length > 0 ? bins[bins.length - 1].dateStr : "—";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          <Calendar className="h-3.5 w-3.5" />
          <span>Study Planner (.ics)</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="max-h-[85vh] w-[min(92vw,540px)] space-y-4 overflow-y-auto p-4">
        {/* Compact Summary Header */}
        <div className="space-y-1 border-b border-[var(--border-hairline)] pb-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Study Planner
            </h3>
            <span className="font-mono-tabular text-xs text-[var(--text-secondary)]">
              {playbackSpeed}x speed
            </span>
          </div>
          <p className="font-mono-tabular text-xs text-[var(--text-secondary)]">
            {bins.length === 0 ? (
              "All videos are completed!"
            ) : (
              <>
                Finish: <strong className="text-[var(--text-primary)]">{finishDate}</strong> ·{" "}
                <strong className="text-[var(--text-primary)]">{bins.length}</strong>{" "}
                {bins.length === 1 ? "study day" : "study days"} ·{" "}
                {uncheckedVideos.length} videos left
              </>
            )}
          </p>
        </div>

        {/* Controls: Budget, Start Date, Include Today, Watching Days */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="daily-budget-input"
                className="block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Mins / Day
              </label>
              <Input
                id="daily-budget-input"
                type="number"
                min={5}
                max={600}
                value={dailyMinutes}
                onChange={(e) =>
                  setDailyMinutes(Math.max(5, Number.parseInt(e.target.value || "45", 10)))
                }
                className="h-8 font-mono-tabular text-xs"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="start-date-input"
                className="block text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Start Date
              </label>
              <Input
                id="start-date-input"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-8 font-mono-tabular text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Watching days">
              {WEEKDAYS.map(({ day, label }) => {
                const active = allowedWeekdays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleWeekday(day)}
                    aria-pressed={active}
                    className={`rounded px-2 py-1 font-mono-tabular text-[11px] transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--text-primary)] text-[var(--bg-canvas)] font-medium"
                        : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
              <Checkbox
                checked={includeToday}
                onCheckedChange={(checked) => setIncludeToday(checked === true)}
              />
              <span>Include today</span>
            </label>
          </div>
        </div>

        {/* Daily Plan Preview Table */}
        {bins.length > 0 && (
          <div className="max-h-48 overflow-y-auto rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                <tr>
                  <th className="px-2.5 py-1.5 font-medium">Date</th>
                  <th className="px-2 py-1.5 font-medium">Day</th>
                  <th className="px-2 py-1.5 font-medium">Videos</th>
                  <th className="px-2 py-1.5 font-medium text-right">Watch Time</th>
                  <th className="px-2.5 py-1.5 font-medium text-right">GCal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] font-mono-tabular">
                {bins.map((bin) => (
                  <tr key={bin.dayIndex} className="hover:bg-[var(--bg-surface)]/70">
                    <td className="px-2.5 py-1.5 text-[var(--text-primary)]">
                      {bin.dateStr}
                    </td>
                    <td className="px-2 py-1.5 text-[var(--text-secondary)]">
                      {bin.weekdayLabel}
                    </td>
                    <td className="px-2 py-1.5 text-[var(--text-secondary)]">
                      {formatVideoRange(bin.videos)}
                    </td>
                    <td className="px-2 py-1.5 text-right text-[var(--text-primary)]">
                      {formatDurationHuman(bin.totalScaledSeconds)}
                    </td>
                    <td className="px-2.5 py-1.5 text-right">
                      <a
                        href={buildGoogleCalendarUrl(playlistTitle, bin, playbackSpeed)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--accent)] hover:underline"
                      >
                        <span>+ GCal</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Calendar Export Actions */}
        <div className="space-y-2 pt-1">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              className="flex-1"
              size="sm"
              disabled={bins.length === 0}
              onClick={handleDownloadIcs}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .ics (Apple / Outlook)</span>
            </Button>

            <Button asChild variant="outline" size="sm" className="flex-1">
              <a
                href="https://calendar.google.com/calendar/r/settings/export"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Open Google Calendar Import</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Google puts Import &amp; Export on the same page: download the .ics file first, then use the top &ldquo;Import &rarr; Select file from your computer&rdquo; section.
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
