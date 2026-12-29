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

export function FaqSection() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto mt-16 w-full max-w-2xl border-t border-[var(--border-hairline)] px-4 pt-8 pb-6"
    >
      <h2
        id="faq-heading"
        className="mb-3 text-sm font-medium uppercase tracking-wider text-[var(--text-secondary)]"
      >
        FAQ
      </h2>
      <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
        {faqs.map((item) => (
          <details key={item.q} className="group py-3.5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-[var(--text-primary)] [&::-webkit-details-marker]:hidden">
              <span>{item.q}</span>
              <span
                aria-hidden="true"
                className="text-[var(--text-secondary)] transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
