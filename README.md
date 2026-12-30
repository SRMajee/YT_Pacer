# YT Pacer

A fast, ad-free YouTube playlist length calculator, study planner, and progress tracker.

- **Live App:** [https://yt-pacer.vercel.app](https://yt-pacer.vercel.app)
- **Pre-loaded CS50 Demo:** [https://yt-pacer.vercel.app/p/PLhQjrBD2T383q7Vn8QnTsVgSvyLpsqL_R](https://yt-pacer.vercel.app/p/PLhQjrBD2T383q7Vn8QnTsVgSvyLpsqL_R)

<!-- Add demo.gif here -->

## Features

- **Playback Speed Pacing Bar:** Instantly see total playlist duration at `1x`, `1.25x`, `1.5x`, `1.75x`, and `2x` speeds.
- **Weekday-Aware Study Planner:** Set your daily study budget and active weekdays to generate a realistic completion date, plus one-click `.ics` calendar file and Google Calendar export.
- **Non-Linear `localStorage` Tracking:** Check off videos in any order; your progress is saved locally in your browser with zero account required.
- **Markdown Checklist Export:** Copy your entire playlist as a clean Markdown checklist for Notion, Obsidian, or GitHub.
- **Optional BYOK (Bring Your Own Key):** Paste your own YouTube Data API v3 key in the footer modal if you hit shared quota limits or want to use your own quota.

## `$0/mo` Architecture & Stack

- **Frontend:** Next.js 15 (App Router, Tailwind CSS) hosted on **Vercel**
- **Backend:** Hono on **Cloudflare Workers**
- **Caching:** Single-key **Cloudflare KV** caching with a 6-hour TTL and fail-open guards so transient KV issues never block playlist fetches

## Self-Hosting / Using Your Own YouTube API Key

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Configure the backend (`backend/`):**
   Copy `backend/.dev.vars.example` to `backend/.dev.vars` and add your YouTube Data API v3 key:
   ```ini
   YOUTUBE_API_KEY=your_youtube_api_key_here
   ```
   For production on Cloudflare Workers, set the secret via Wrangler:
   ```bash
   pnpm --filter @yt-planner/backend exec wrangler secret put YOUTUBE_API_KEY
   ```

3. **Configure the frontend (`frontend/`):**
   Copy `frontend/.env.local.example` to `frontend/.env.local` and set `BACKEND_URL` to your Worker URL (e.g. `http://localhost:8787` for local dev).

4. **Run locally:**
   ```bash
   pnpm dev
   ```

## FAQ

**Is YT Pacer really free and ad-free?**
Yes. YT Pacer runs on a `$0/mo` serverless architecture (Vercel + Cloudflare Workers) with no ads, no tracking, and no paywalls.

**Do I need an account to save my progress?**
No. Checked videos and study preferences are stored locally in your browser's `localStorage`.

**How does the Study Planner & `.ics` export work?**
Choose your daily study time and which days of the week you study. YT Pacer groups videos into daily sessions and exports an `.ics` file you can import into Apple Calendar, Outlook, or Google Calendar.

**What is the maximum playlist size?**
Up to **500 videos** per playlist.

**Why would I use my own YouTube API key, and is it stored safely?**
If the shared public quota is ever exhausted, you can paste your own YouTube Data API v3 key via the **API Key** button in the footer. It is stored only in your browser's `localStorage` (`yt_pacer_api_key`) and sent only as the `X-YouTube-Api-Key` header on playlist requests.

**Does it work with private or unlisted playlists?**
It works with **public** and **unlisted** playlists. Private playlists cannot be accessed without OAuth.

---

© 2026 Made by Sumesh Majee · [GitHub](https://github.com/SRMajee)
