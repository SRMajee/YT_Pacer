# YouTube Playlist Length & Study Planner

A fast, zero-ad, zero-login YouTube playlist duration calculator, non-linear progress tracker, and `.ics` study planner.
https://yt-pacer.vercel.app
## Monorepo Structure

```text
├── shared/     # @yt-planner/shared — Zod schemas, TypeScript types, YouTube URL/ID parser
├── backend/    # @yt-planner/backend — Hono REST API (Cloudflare Workers / Wrangler)
└── frontend/   # @yt-planner/frontend — Next.js (App Router), Tailwind CSS, shadcn/ui
```

---

## Prerequisites

- **Node.js** `>= 22.x` (required for `node --experimental-strip-types` test runner)
- **pnpm** `>= 10.x`

---

## Getting Started

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables

**Backend (`backend/.dev.vars`)**:
```bash
cp backend/.dev.vars.example backend/.dev.vars
```
Set `YOUTUBE_API_KEY` in `backend/.dev.vars`.
> **Note:** If `YOUTUBE_API_KEY` is omitted, the 1-click **"Try Sample Playlist"** pill still works using the built-in CS50x 2024 fixture.

**Frontend (`frontend/.env.local`)**:
```bash
cp frontend/.env.local.example frontend/.env.local
```
Default `BACKEND_URL` is `http://localhost:8787`.

### 3. Start the development servers
```bash
pnpm dev
```
This runs both workspaces concurrently:
- **Frontend (Next.js)**: `http://localhost:3000`
- **Backend (Wrangler/Hono)**: `http://localhost:8787`

---

## Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Starts both `frontend` (`3000`) and `backend` (`8787`) in parallel |
| `pnpm typecheck` | Runs `tsc --noEmit` across `shared`, `backend`, and `frontend` |
| `pnpm test` | Runs all unit tests across `shared`, `backend`, and `frontend` |
| `pnpm build` | Builds all workspace packages |
| `pnpm --filter @yt-planner/frontend build` | Builds the Next.js production bundle |

---

## Keeping It Updated in Future Changes

1. **Modifying API Contracts (`/shared`)**:
   - Update Zod schemas in `shared/src/schemas.ts` and inferred types in `shared/src/types.ts`.
   - Use extensionless relative imports (`./schemas`, `./types`) inside `shared/src/` so both Next.js and Wrangler resolve them cleanly.
   - Run `pnpm typecheck` to verify both `backend` and `frontend` stay in sync.

2. **Plugging in Phase 2 Caching (`/backend`)**:
   - Implement `CacheStore` (`get`, `set`, `mget`, `mset`) from `backend/src/cache/cache-store.ts` (e.g., `CloudflareKvCacheStore`).
   - Swap `NoopCacheStore` for your new implementation in `backend/src/index.ts`—no route handler changes required.

3. **Adding UI Features (`/frontend`)**:
   - Keep semantic CSS variables in `frontend/src/app/globals.css` (`--bg-canvas`, `--bg-surface`, `--border-hairline`, `--text-primary`, `--text-secondary`, `--accent`, `--success`) for Light/Dark parity.
   - Use `.font-mono-tabular` on all durations, counts, and percentages to prevent layout jitter.
   - Keep `README.md` updated whenever new environment variables, scripts, or workspace packages are added. 
