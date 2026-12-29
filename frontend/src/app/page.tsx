import { PlaylistInput } from "@/components/playlist-input";
import { ThemeToggle } from "@/components/theme-toggle";

const faqs = [
  {
    q: "Is YT Pacer really free and ad-free?",
    a: "Yes. YT Pacer runs on a $0/mo serverless architecture (Vercel + Cloudflare Workers) with no ads, no tracking, and no paywalls.",
  },
  {
    q: "Do I need an account to save my progress?",
    a: "No. Checked videos and study preferences are stored locally in your browser's localStorage.",
  },
  {
    q: "How does the Study Planner & .ics export work?",
    a: "Choose your daily study time and which days of the week you study. YT Pacer groups remaining videos into daily sessions and exports an .ics file for Apple Calendar, Outlook, or Google Calendar.",
  },
  {
    q: "What is the maximum playlist size?",
    a: "Up to 500 videos per playlist.",
  },
  {
    q: "Why would I use my own YouTube API key, and is it stored safely?",
    a: "If the shared public quota is ever exhausted, you can paste your own YouTube Data API v3 key via the API Key button in the footer. It is stored only in localStorage (yt_pacer_api_key) and sent only as the X-YouTube-Api-Key header on playlist requests.",
  },
  {
    q: "Does it work with private or unlisted playlists?",
    a: "It works with public and unlisted playlists. Private playlists cannot be accessed without OAuth.",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-sm font-semibold tracking-tight">
            YT Pacer
          </span>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-16">
        <div className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              YouTube Playlist Length & Study Planner
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Calculate total duration at any playback speed, track non-linear
              progress locally, and export a daily `.ics` study schedule. Zero
              ads, zero login.
            </p>
          </div>

          <PlaylistInput />

          <div className="grid grid-cols-1 gap-3 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--text-secondary)] sm:grid-cols-3">
            <div>
              <span className="block font-medium text-[var(--text-primary)]">
                Non-linear Progress
              </span>
              Check off any video in any order; saved in localStorage.
            </div>
            <div>
              <span className="block font-medium text-[var(--text-primary)]">
                Visual Pacing Bar
              </span>
              Spot long lectures vs. short intros at a glance.
            </div>
            <div>
              <span className="block font-medium text-[var(--text-primary)]">
                .ics & Markdown Export
              </span>
              Bin remaining videos into daily calendar blocks.
            </div>
          </div>

          <section
            aria-labelledby="faq-heading"
            className="border-t border-[var(--border-hairline)] pt-6"
          >
            <h2
              id="faq-heading"
              className="mb-3 text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]"
            >
              FAQ
            </h2>
            <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
              {faqs.map((item) => (
                <details key={item.q} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xs font-medium text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <span
                      aria-hidden="true"
                      className="text-[var(--text-secondary)] transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
