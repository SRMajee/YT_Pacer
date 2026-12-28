import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractPlaylistId } from "./url-parser.ts";

describe("extractPlaylistId", () => {
  it("extracts from full YouTube playlist URL", () => {
    assert.equal(
      extractPlaylistId("https://www.youtube.com/playlist?list=PLhQjrBD2T381WAXg5i4-iy485R5v4X_sM"),
      "PLhQjrBD2T381WAXg5i4-iy485R5v4X_sM"
    );
  });

  it("extracts from watch URL with list= parameter", () => {
    assert.equal(
      extractPlaylistId("https://www.youtube.com/watch?v=3LPJfIKxwWc&list=PLhQjrBD2T381WAXg5i4-iy485R5v4X_sM&index=1"),
      "PLhQjrBD2T381WAXg5i4-iy485R5v4X_sM"
    );
  });

  it("accepts raw playlist ID", () => {
    assert.equal(
      extractPlaylistId("PLhQjrBD2T381WAXg5i4-iy485R5v4X_sM"),
      "PLhQjrBD2T381WAXg5i4-iy485R5v4X_sM"
    );
  });

  it("rejects non-YouTube URLs and invalid inputs", () => {
    assert.equal(extractPlaylistId("https://vimeo.com/12345?list=PL1234567890"), null);
    assert.equal(extractPlaylistId("not a playlist"), null);
    assert.equal(extractPlaylistId(""), null);
  });
});
