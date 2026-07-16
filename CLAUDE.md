# RetroActive Reviews — project context for Claude Code

Stack: Next.js (App Router) + TypeScript + Prisma + PostgreSQL. Tailwind for styling.
Deploy target: Render (Web Service + Render Postgres). Email via Resend.

## Non-negotiable product rules
- This app NEVER generates, drafts, or posts review text. It routes customers to Google's own review composer.
- The Google review link must be reachable at EVERY star rating. Do not hide it from low raters (that's "review gating" and it's against Google/FTC rules).
- Private feedback is owner-only: stored in DB + emailed to owner, never published.
- Secrets live in Render env vars, never in git.

Build in the order defined in PRD.md Section 13 (M0 -> M4). Small commits.

## Prisma 7 note
This project uses Prisma 7, which changed how the client connects. The connection string lives only in `prisma.config.ts` (used by the CLI for migrations) — `datasource.url` in `schema.prisma` is no longer supported. At runtime, `PrismaClient` must be constructed with a driver adapter (`@prisma/adapter-pg` + `pg`), not a bare `new PrismaClient()`. See `src/lib/prisma.ts` for the singleton. Generated client output lives in `src/generated/prisma` (gitignored, regenerated via the `postinstall` script).

## Status
M0–M4 (Phase 1 MVP) shipped, plus the admin UI (first piece of Phase 2). Rating flow,
owner dashboard, QR generation, and business create/edit are all live. Stats/feedback
list endpoints from PRD.md Section 8.4 were folded into server components instead of
separate GET API routes (simpler, no extra round-trip) — only the mutations
(`/api/rating`, `/api/feedback`, `/api/google-click`, `/api/business/:slug/feedback/:id/resolve`,
`/api/admin/business`, `/api/admin/business/:slug`, `/api/business/:slug/qr`) exist as routes.
Still open: real per-owner auth, SMS requests, reminder cron, dashboard date filtering.

## Deployment (Render)
Live at **https://retroactive-reviews.onrender.com**. Web Service `srv-d9c6vertqb8s73ah530g`
+ Postgres `dpg-d9c6ubrbc2fs73be2q7g-a`, both in the `healthnav` environment
(`evm-d9c6kjj7uimc73cu6sv0`) under project "My project", region Virginia, **free tier**.

Two things that weren't obvious from Render's docs and cost real debugging time:
- **`preDeployCommand` requires a paid instance** — free tier silently skips it
  ("Predeploy command not run. Commands can only run on paid instance types"). The
  migration is folded into the build command instead: `npm install && npx prisma
  migrate deploy && npm run build`. If this ever moves to a paid plan, `preDeployCommand`
  is the cleaner place for it (runs after build, before the new instance takes traffic).
- **External Postgres connections need `?sslmode=require`** on the connection string —
  the internal connection string (used by the Web Service itself) doesn't need it, but
  connecting from outside Render's network (e.g. running `prisma db seed` from a laptop)
  fails with a misleading Prisma `P1010 DatabaseAccessDenied` without it.

**Free tier gotchas (per PRD.md Section 9)**: the Postgres instance is deleted ~30 days
after creation — this one **expires 2026-08-15**, set a reminder to move to Starter
before then if a real client depends on it. The web service also sleeps after 15min
idle (cold start on the next request).

The Postgres instance's `ipAllowList` blocks all external connections by default (`null`).
Internal connections from the Web Service work regardless. To connect from outside Render
(e.g. re-seeding), temporarily add your IP via `PATCH /v1/postgres/:id` with
`ipAllowList: [{cidrBlock, description}]`, then clear it back to `[]` when done.
