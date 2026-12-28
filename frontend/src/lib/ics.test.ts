import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { VideoItem } from "@yt-planner/shared";
import {
  buildGoogleCalendarUrl,
  buildStudyPlan,
  generateStudyPlanIcs,
} from "./ics.ts";

const mockVideos: VideoItem[] = [
  {
    id: "v1",
    title: "Intro, Setup & Basics",
    channelTitle: "Test",
    position: 0,
    durationSeconds: 1800, // 30m at 1x, 15m at 2x
    thumbnailUrl: null,
    url: "https://www.youtube.com/watch?v=v1&list=PLtest",
  },
  {
    id: "v2",
    title: "Deep Dive Lecture",
    channelTitle: "Test",
    position: 1,
    durationSeconds: 7200, // 120m at 1x, 60m at 2x (oversized for 45m budget)
    thumbnailUrl: null,
    url: "https://www.youtube.com/watch?v=v2&list=PLtest",
  },
  {
    id: "v3",
    title: "Summary",
    channelTitle: "Test",
    position: 2,
    durationSeconds: 1200, // 20m at 1x, 10m at 2x
    thumbnailUrl: null,
    url: "https://www.youtube.com/watch?v=v3&list=PLtest",
  },
];

describe("buildStudyPlan & generateStudyPlanIcs", () => {
  it("respects playback speed and puts oversized videos in their own day block", () => {
    const bins = buildStudyPlan(mockVideos, 45, "2026-01-10", 2);
    assert.equal(bins.length, 3);
    assert.equal(bins[0].dateStr, "2026-01-10");
    assert.equal(bins[0].videos[0].id, "v1");
    assert.equal(bins[1].dateStr, "2026-01-11");
    assert.equal(bins[1].videos[0].id, "v2");
    assert.equal(bins[2].dateStr, "2026-01-12");
    assert.equal(bins[2].videos[0].id, "v3");
  });

  it("skips unchecked weekdays (Mon-Fri only) and respects includeToday=false", () => {
    // 2026-01-09 is a Friday. Mon-Fri = [1,2,3,4,5].
    // With includeToday=true: Day 1 = Fri 2026-01-09, Day 2 = Mon 2026-01-12, Day 3 = Tue 2026-01-13
    const bins = buildStudyPlan(mockVideos, 45, "2026-01-09", 2, [1, 2, 3, 4, 5], true);
    assert.equal(bins.length, 3);
    assert.equal(bins[0].dateStr, "2026-01-09");
    assert.equal(bins[0].weekdayLabel, "Fri");
    assert.equal(bins[1].dateStr, "2026-01-12");
    assert.equal(bins[1].weekdayLabel, "Mon");
    assert.equal(bins[2].dateStr, "2026-01-13");
    assert.equal(bins[2].weekdayLabel, "Tue");

    // With includeToday=false starting Friday 2026-01-09: first day skips Sat/Sun -> Mon 2026-01-12
    const binsTomorrow = buildStudyPlan(mockVideos, 45, "2026-01-09", 2, [1, 2, 3, 4, 5], false);
    assert.equal(binsTomorrow[0].dateStr, "2026-01-12");
  });

  it("generates RFC 5545 compliant .ics with CRLF, exclusive DTEND, and escaped text", () => {
    const bins = buildStudyPlan(mockVideos, 45, "2026-01-10", 1.5);
    const ics = generateStudyPlanIcs("CS50, 2024", bins, 1.5);

    assert.ok(ics.includes("\r\n"), "Must use CRLF line endings");
    assert.ok(ics.includes("DTSTART;VALUE=DATE:20260110\r\n"));
    assert.ok(ics.includes("DTEND;VALUE=DATE:20260111\r\n"));
    assert.ok(ics.includes("Playback Speed: 1.5x\\n"));
    assert.ok(ics.includes("Intro\\, Setup & Basics"));
  });

  it("generates valid Google Calendar template URL for a study day", () => {
    const bins = buildStudyPlan(mockVideos, 45, "2026-01-10", 1.5);
    const gcalUrl = new URL(buildGoogleCalendarUrl("CS50 2024", bins[0], 1.5));

    assert.equal(gcalUrl.origin, "https://calendar.google.com");
    assert.equal(gcalUrl.searchParams.get("action"), "TEMPLATE");
    assert.equal(gcalUrl.searchParams.get("dates"), "20260110/20260111");
    assert.ok(gcalUrl.searchParams.get("text")?.includes("Study Day 1: CS50 2024"));
    assert.ok(gcalUrl.searchParams.get("details")?.includes("Playback Speed: 1.5x"));
    assert.ok(gcalUrl.searchParams.get("details")?.includes("https://www.youtube.com/watch?v=v1"));
  });
});
