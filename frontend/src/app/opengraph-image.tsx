import { ImageResponse } from "next/og";

export const alt = "YT Pacer — YouTube Playlist Length Calculator & Study Planner";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const PACING_BARS = [
  { height: 28, active: true },
  { height: 48, active: true },
  { height: 68, active: true },
  { height: 40, active: true },
  { height: 84, active: true },
  { height: 56, active: false },
  { height: 72, active: false },
  { height: 36, active: false },
  { height: 60, active: false },
];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#121212",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            border: "1px solid #262626",
            borderRadius: "20px",
            padding: "56px 64px",
            backgroundColor: "#161616",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 20px",
                borderRadius: "9999px",
                backgroundColor: "rgba(255, 77, 77, 0.12)",
                border: "1px solid rgba(255, 77, 77, 0.35)",
                color: "#FF4D4D",
                fontSize: "22px",
                fontWeight: 600,
                letterSpacing: "0.02em",
              }}
            >
              1x · 1.5x · 2x · .ics · Markdown
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "10px",
                height: "88px",
              }}
            >
              {PACING_BARS.map((bar, index) => (
                <div
                  key={index}
                  style={{
                    width: "12px",
                    height: `${bar.height}px`,
                    borderRadius: "4px",
                    backgroundColor: bar.active ? "#FF4D4D" : "#2E2E2E",
                  }}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div
              style={{
                fontSize: "88px",
                fontWeight: 800,
                letterSpacing: "-0.04em",
                lineHeight: 1.05,
                color: "#FFFFFF",
              }}
            >
              YT Pacer
            </div>
            <div
              style={{
                fontSize: "34px",
                fontWeight: 400,
                lineHeight: 1.35,
                color: "#A3A3A3",
                maxWidth: "900px",
              }}
            >
              Zero-ad YouTube playlist length calculator &amp; study planner
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
