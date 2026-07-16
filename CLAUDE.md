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

## Planned API routes (M1+, not yet implemented)
Per PRD.md Section 8.4:
```
GET  /:slug                        // public rating page (server-rendered, branded)
POST /api/rating                   // { businessSlug, stars } -> creates Rating, returns routing
POST /api/feedback                 // { ratingId, comment } -> stores + emails owner
POST /api/google-click             // { ratingId } -> logs GoogleClick (fire-and-forget)

// Owner / operator (protected)
GET  /api/business/:slug/stats
GET  /api/business/:slug/feedback
POST /api/business/:slug/feedback/:id/resolve

// Operator only
POST /api/admin/business
PUT  /api/admin/business/:id
GET  /api/admin/business/:id/qr
```
