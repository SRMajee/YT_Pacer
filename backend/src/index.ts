import { Hono } from "hono";
import { cors } from "hono/cors";
import { createPlaylistRouter, type BackendBindings } from "./routes/playlist.js";
import { AppError } from "./services/youtube.js";

const app = new Hono<{ Bindings: BackendBindings }>();

app.use(
  "*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "X-YouTube-Api-Key"],
  })
);

app.get("/health", (c) => c.json({ ok: true }));
app.route("/api/playlist", createPlaylistRouter());

app.onError((err, c) => {
  if (err instanceof AppError) {
    return c.json(
      {
        error: {
          code: err.code,
          message: err.message,
        },
      },
      err.status
    );
  }

  console.error("Unhandled backend error:", err);
  return c.json(
    {
      error: {
        code: "UPSTREAM_ERROR",
        message: "An unexpected server error occurred.",
      },
    },
    502
  );
});

export default app;
