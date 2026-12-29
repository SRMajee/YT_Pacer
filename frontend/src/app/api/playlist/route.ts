import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8787";

export async function GET(request: NextRequest) {
  const input = request.nextUrl.searchParams.get("input") ?? "";
  const url = new URL("/api/playlist", BACKEND_URL);
  url.searchParams.set("input", input);

  const customApiKey = request.headers.get("X-YouTube-Api-Key")?.trim();
  const headers: HeadersInit = {};
  if (customApiKey) {
    headers["X-YouTube-Api-Key"] = customApiKey;
  }

  try {
    const res = await fetch(url.toString(), {
      cache: "no-store",
      headers,
    });
    const body = await res.json();
    return NextResponse.json(body, { status: res.status });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "UPSTREAM_ERROR",
          message:
            "Could not reach the playlist API backend. Please ensure the backend server is running.",
        },
      },
      { status: 502 }
    );
  }
}
