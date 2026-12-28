import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseIsoDuration } from "./duration.ts";

describe("parseIsoDuration", () => {
  it("parses P0D live streams as 0 seconds", () => {
    assert.equal(parseIsoDuration("P0D"), 0);
  });

  it("parses multi-hour, minute, and second durations", () => {
    assert.equal(parseIsoDuration("PT2H15M30S"), 2 * 3600 + 15 * 60 + 30);
    assert.equal(parseIsoDuration("PT45M"), 45 * 60);
    assert.equal(parseIsoDuration("P1DT2H"), 86400 + 7200);
  });

  it("returns 0 for null or invalid strings", () => {
    assert.equal(parseIsoDuration(null), 0);
    assert.equal(parseIsoDuration("invalid"), 0);
  });
});
