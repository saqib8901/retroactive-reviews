# PRD — RetroActive Reviews

**Working product name:** RetroActive Reviews (rename freely)
**Owner:** Saqib Shams / RetroActive AI
**Pilot customer:** Posh Dental, Levittown NY (Dr. Najla Najeeb)
**Version:** 0.1 (draft)
**Last updated:** July 16, 2026
**Status:** Pre-build. This doc is the input for the Claude Code build in VS Code.

---

## 1. Summary

RetroActive Reviews is a lightweight web app that helps a local business turn happy customers into public Google reviews while catching unhappy ones privately before they post. A customer finishes their visit, scans a QR code or taps a link, rates the experience, and gets routed: a smooth path to the Google review page, plus an option to send private feedback to the owner. The owner sees a small dashboard with rating counts, private feedback, and how many people clicked through to Google.

The app is multi-tenant from the data layer up so RetroActive AI can sell it to more than one Long Island business (barbershops, auto shops, delis, dental offices) off a single deployment. Hosting is on Render. The build happens in VS Code with Claude Code.

A note on scope: this is a reputation *funnel*, not a review generator. It never writes or posts reviews on a customer's behalf. That line matters legally (Section 4) and it's the difference between a product that lifts a listing and one that gets it wiped.

---

## 2. Problem and opportunity

Most of the businesses RetroActive already targets have the same review problem Posh Dental has: a handful of reviews, one or two bad ones dragging the average, and no system for asking. The owners know word-of-mouth but not "scan this after your appointment." Happy customers walk out the door and never think about Google again. The one angry customer, though, goes home and writes three paragraphs.

The fix is not fake reviews. It's volume of real ones plus a private channel that intercepts complaints. That's a productizable, recurring-revenue service that pairs naturally with the websites RetroActive already builds. A shop that just paid $300 for a site is a warm lead for a $30/month reviews tool.

---

## 3. Goals and non-goals

### Goals
- Give a business a QR code and a short link that route customers to a rating page.
- Send positive raters to their Google review page with one tap.
- Capture negative feedback privately and email it to the owner immediately.
- Give the owner a simple dashboard: ratings over time, private feedback inbox, Google click-through count.
- Support multiple businesses on one deployment (each with its own slug, branding, and Google link).
- Ship an MVP one business can use in production within a few weeks.

### Non-goals (for now)
- Writing, drafting, or auto-posting reviews. Never.
- Scraping or importing existing Google reviews (Places API display is a later phase).
- Responding to reviews on the owner's behalf.
- Yelp, Facebook, or Apple Maps routing (Google only for v1).
- Self-serve signup and billing (RetroActive onboards each client manually at first).

---

## 4. Compliance guardrails (read before designing anything)

This shapes the whole product, so it comes before the features.

Two rulebooks apply. The FTC's rule on fake and deceptive reviews (16 CFR Part 465, in force since 2024) bans fake reviews, paid reviews, undisclosed insider reviews, and *review suppression*. Civil penalties run into tens of thousands of dollars per violation (the exact figure adjusts for inflation, so verify the current number before making any claims to clients). Separately, Google's own review policies prohibit fake engagement and prohibit "review gating," which Google defines as selectively asking only happy customers for public reviews while diverting unhappy ones elsewhere.

So here's the design rule the app follows:

**Every customer sees the public Google review option, regardless of how they rated.** The private-feedback path is offered *in addition*, never *instead*. We make the happy path frictionless and we make the private path easy, but we never hide the Google link from someone who gave two stars.

That still delivers the value: happy customers get a nudge and a one-tap link, and the owner gets an early-warning inbox for problems. What it avoids is the pattern that gets listings penalized and, as the vendor, could put RetroActive on the wrong side of an FTC action.

**The gating variant (documented, not recommended).** Many competitor tools do split on sentiment: 4-5 stars go to Google, 1-3 stars go only to a private form and never see the Google link. It converts better on paper. It's also the exact behavior Google calls review gating and the FTC's suppression provisions target. If a client insists on it, that's a conversation to have with eyes open and probably in writing, but the spec below builds the open funnel as the default.

**Hard rules baked into the code:**
- No feature anywhere generates review text.
- The rating page never pre-writes what a customer should say.
- Private feedback is stored and emailed to the owner; it is never published anywhere.
- The Google review link is reachable from the rating page at every rating level.

---

## 5. Users and personas

**The customer (end user).** A patient at Posh Dental, a guy who just got a fade, someone picking up baklava. On their phone, in a hurry, low patience. They will give you exactly one tap of effort. The rating page has to load instantly and ask for almost nothing.

**The business owner (buyer/admin).** Dr. Najeeb, a barbershop owner, a deli owner. Not technical. Wants to see "are reviews going up" and "did anyone complain." Checks maybe once a week. The dashboard has to be readable at a glance with zero training.

**RetroActive (you, the operator).** You onboard businesses, set their Google link and branding, print their QR, and monitor across all clients. You need a way to add a business and configure it fast. Early on this can be you editing config directly; later it's an admin screen.

---

## 6. Core user flows

### 6.1 Customer rating flow (the heart of the app)

1. Customer scans the shop's QR code or taps a link (`reviews.retroactive.app/poshdental` or similar).
2. Rating page loads: shop name, logo, brand color, one line ("How was your visit?"), and five tappable stars. Nothing else.
3. Customer taps a rating. The tap itself is the submit; no second button.
4. Routing:
   - **4-5 stars:** "Glad to hear it. Would you share that on Google?" with a big button to the Google review page (opens the native review composer). A small secondary link: "Or send us private feedback."
   - **1-3 stars:** "Sorry it wasn't better. Tell us what happened?" with a short private feedback textarea and a send button. Below it, still visible: "You can also leave a public Google review." (This is the compliance rule from Section 4.)
5. Every rating, and any private comment, is recorded with a timestamp and the business it belongs to.
6. If the customer clicks through to Google, log the click event (this is the metric owners care about).

### 6.2 Owner dashboard flow

1. Owner logs in (MVP: a per-business password link; v2: real accounts).
2. Lands on an overview: total ratings this month, average rating, a small bar chart of the star distribution, and Google click-through count.
3. Private feedback inbox: each negative comment as a card with rating, text, and time. Mark as read / resolved.
4. That's it for MVP. No settings the owner can break.

### 6.3 RetroActive operator flow

1. Add a business: name, slug, Google review URL, logo upload, brand hex color, owner notification email.
2. Generate and download that business's QR code (PNG/SVG) pointing at their rating URL.
3. View any business's dashboard.
4. MVP: this can be a seeded config file or a protected `/admin` route. It does not need to be pretty on day one.

---

## 7. Feature scope by phase

### Phase 1 — MVP (the thing one client uses in production)
- Rating page per business (slug-based URL), branded with logo + color.
- Star tap with sentiment routing (open funnel, per Section 4).
- Google review deep link.
- Private feedback capture, stored in DB and emailed to the owner.
- Google click-through logging.
- Minimal owner dashboard: counts, star distribution, private feedback inbox, behind a password.
- QR code generation for a business's link.
- Multi-tenant data model (even though you'll onboard businesses by hand).

### Phase 2 — v1.1 (makes it sellable and less manual)
- Real owner authentication (accounts, password reset).
- Operator admin UI to add/edit businesses and download QRs without touching code.
- Send review requests by SMS (Twilio) and email (Resend): paste a phone/email, or bulk CSV upload after a busy day.
- One automated reminder to non-responders (Render cron job).
- Basic date-range filtering on the dashboard.

### Phase 3 — v2 (RetroActive SaaS)
- Self-serve onboarding for new businesses.
- Stripe billing (monthly per location).
- Live Google rating + review count on the dashboard via Google Places API (verify Maps Platform pricing first; it's usage-billed).
- Multiple review destinations (Yelp, Facebook).
- Team seats per business, white-label option.

Build Phase 1 completely before touching Phase 2. Resist the urge to start with auth and billing.

---

## 8. Technical architecture

### 8.1 Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Frontend and API in one deployable. Claude Code builds Next.js well. Scales into the SaaS cleanly. |
| Database | PostgreSQL (Render Postgres) | Relational fits the tenant → customer → rating shape. Managed on Render. |
| ORM | Prisma | Type-safe schema and migrations; Claude Code handles it fluently. |
| Email | Resend | Simple API, generous free tier, good for owner notifications. |
| SMS (Phase 2) | Twilio | You already have Twilio context and possible startup credits. |
| QR generation | `qrcode` npm package | Generate PNG/SVG server-side or at build time. |
| Styling | Tailwind CSS | Fast, and the frontend-design skill covers the tokens when we build UI. |
| Hosting | Render Web Service + Render Postgres | Render natively runs a persistent Next.js server plus a managed DB. |

**Simpler alternative if you want to prototype in a weekend:** a single Node/Express app serving static HTML for the rating page, Postgres for storage, and Resend for email. Lighter to reason about, but you'll rebuild it for the SaaS. The Next.js path costs a bit more upfront and saves the rewrite. Recommendation: go Next.js.

### 8.2 Render service topology

- **1 Web Service** running the Next.js app (build: `npm run build`, start: `npm start`).
- **1 Render Postgres** database in the *same region* as the web service (the internal connection URL only works same-region and is faster).
- **1 Cron Job** (Phase 2) for reminder sends.
- Environment variables set in the Render dashboard, not committed to git.

Everything deploys from a connected GitHub repo. Push to `main` triggers a build and deploy.

### 8.3 Data model

```
Business
  id            uuid pk
  slug          text unique         // "poshdental"
  name          text                // "Posh Dental"
  google_review_url  text           // the write-review deep link (see Appendix)
  logo_url      text
  brand_color   text                // hex, e.g. "#C0392B"
  owner_email   text                // where private feedback is sent
  created_at    timestamptz

Rating
  id            uuid pk
  business_id   uuid fk -> Business
  stars         int                 // 1..5
  created_at    timestamptz

Feedback                            // private negative feedback only
  id            uuid pk
  business_id   uuid fk -> Business
  rating_id     uuid fk -> Rating   // the rating that triggered it
  comment       text
  is_resolved   boolean default false
  created_at    timestamptz

GoogleClick                         // logged when a customer taps through to Google
  id            uuid pk
  business_id   uuid fk -> Business
  rating_id     uuid fk -> Rating (nullable)
  created_at    timestamptz

OwnerUser                           // Phase 2 auth
  id            uuid pk
  business_id   uuid fk -> Business
  email         text unique
  password_hash text
  created_at    timestamptz
```

### 8.4 API endpoints (Next.js route handlers)

```
GET  /:slug                        // public rating page (server-rendered, branded)
POST /api/rating                   // { businessSlug, stars } -> creates Rating, returns routing
POST /api/feedback                 // { ratingId, comment } -> stores + emails owner
POST /api/google-click             // { ratingId } -> logs GoogleClick (fire-and-forget)

// Owner / operator (protected)
GET  /api/business/:slug/stats     // counts, distribution, click-throughs
GET  /api/business/:slug/feedback  // private feedback list
POST /api/business/:slug/feedback/:id/resolve

// Operator only
POST /api/admin/business           // create a business
PUT  /api/admin/business/:id       // edit
GET  /api/admin/business/:id/qr    // returns QR PNG/SVG for the slug's URL
```

### 8.5 Environment variables

```
DATABASE_URL              # from Render Postgres (internal URL, same region)
RESEND_API_KEY            # email
ADMIN_PASSWORD            # MVP gate for /admin and owner dashboards
NEXT_PUBLIC_APP_URL       # e.g. https://reviews.retroactive.app
TWILIO_ACCOUNT_SID        # Phase 2
TWILIO_AUTH_TOKEN         # Phase 2
TWILIO_FROM_NUMBER        # Phase 2
GOOGLE_MAPS_API_KEY       # Phase 3, for live rating display
```

### 8.6 Third-party integrations

**Google review link.** No API needed for the core funnel. You get each business's write-review deep link once and store it (Appendix A). This is the single most important config field per business.

**Resend (email).** On new private feedback, send the owner an email with the rating, the comment, and a link to the dashboard. Keep it plain and immediate.

**Twilio (Phase 2 SMS).** For sending review requests. You have prior Twilio context and may qualify for startup credits, which offsets the per-message cost.

**Google Places API (Phase 3).** Only for displaying a business's live star average and review count on their dashboard. It's usage-billed under Google Maps Platform, so confirm current pricing before you build it in. Not required for anything in Phase 1 or 2.

---

## 9. Build and deploy workflow (VS Code + Claude Code + GitHub + Render)

This is the actual sequence to stand the project up.

**One-time setup**
1. Install Node.js 18 or newer (Next.js and Claude Code both need it).
2. Install Claude Code: `npm install -g @anthropic-ai/claude-code`. Docs: https://docs.claude.com/en/docs/claude-code/overview
3. Open your project folder in VS Code. Run `claude` in the integrated terminal (or use the Claude Code VS Code extension). Claude Code reads and edits files in the repo directly.
4. Create an empty GitHub repo and connect it (`git init`, add remote).

**Using this PRD with Claude Code**
5. Save this file into the repo as `PRD.md`. Also drop a short `CLAUDE.md` at the repo root telling Claude Code the ground rules (stack, the compliance rules from Section 4, "never generate review text"). Claude Code reads `CLAUDE.md` automatically as project context.
6. Prompt Claude Code phase by phase, not all at once. Start with: "Scaffold the Next.js + TypeScript + Prisma project per PRD.md Section 8. Set up the Prisma schema for the data model in 8.3." Then the rating page, then the API routes, then the dashboard.
7. Commit after each working piece. Small commits, so a bad change is easy to roll back.

**Deploying to Render**
8. In Render, create a new Web Service from the GitHub repo. Build command `npm install && npm run build`, start command `npm start`.
9. Create a Render Postgres database in the same region. Copy its internal `DATABASE_URL` into the web service's environment variables.
10. Add the rest of the env vars from Section 8.5.
11. Run `prisma migrate deploy` on first deploy (Render can run this as part of the build or a one-off job).
12. Push to `main`; Render builds and gives you a live HTTPS URL. Point a subdomain (`reviews.retroactive.app`) at it.

**The free-tier gotcha to plan around:** Render's free Postgres database is deleted 30 days after creation (with a short grace period), and free web services sleep after 15 minutes of inactivity and cold-start on the next request. Fine for building and demos. The moment a real client depends on it, move to the paid Starter tiers (Section 11) so nothing sleeps and no data evaporates.

---

## 10. Security and privacy

- Private feedback can contain complaints about staff or care. Treat it as sensitive: restrict it to the owner's dashboard and the notification email, nothing public, no third parties.
- Gate all owner and admin routes. MVP uses a shared password; move to real auth in Phase 2 before onboarding multiple clients.
- Store secrets only in Render env vars. Never commit `DATABASE_URL`, API keys, or `ADMIN_PASSWORD`.
- Rate-limit `POST /api/rating` and `/api/feedback` so nobody can spam a business's numbers.
- If Posh Dental (a medical practice) ever wants patient identifiers attached to feedback, stop and reassess. HIPAA changes the picture, and Render's HIPAA support carries a surcharge. The MVP deliberately collects no patient names or health info to stay clear of this.

---

## 11. Cost breakdown

Render pricing verified July 2026; it changes, so confirm on render.com/pricing before quoting a client.

| Stage | Setup | Monthly |
|---|---|---|
| Development / demo | Free tier (web service sleeps, DB expires in ~30 days) | $0 |
| Live MVP, one client | Starter web service $7 + Starter Postgres $7 | ~$14 |
| Adding SMS (Phase 2) | Twilio pay-as-you-go (US SMS ~$0.008/msg) | usage-based, small at low volume |
| Email (all phases) | Resend free tier covers early volume | $0 to start |
| Live Google rating (Phase 3) | Google Maps Platform, usage-billed | verify current rates |

At ~$14/month in hosting to run one paying client, a $30/month price per business has healthy margin, and the same single deployment serves every client you add.

---

## 12. Business model (RetroActive angle)

Websites are one-time revenue ($300 + ~$100/yr hosting). Reviews are recurring, which is the better business. Suggested shape:

- Setup: a one-time fee to onboard (configure branding, print QR, place the table tent / front-desk card). Anchor it around your existing $300 site work or bundle it.
- Recurring: a monthly fee per location for the funnel, dashboard, and (Phase 2) automated SMS/email requests.
- Natural upsell to existing site clients: the barbershops, auto shops, and delis you already built sites for are the first ten calls. "Your site's live, want reviews flowing to it?"

Posh Dental is the pilot and the case study. First real testimonial from a happy client owner makes the next sale easier, same dynamic as the sites.

---

## 13. Milestones

| Milestone | Definition of done |
|---|---|
| M0: Repo + deploy skeleton | Next.js app deploys to Render, connects to Postgres, shows a "hello" page. |
| M1: Rating page | Branded per-slug page, star tap works, routing logic in place (open funnel). |
| M2: Storage + email | Ratings and feedback save to DB; owner gets an email on new feedback. |
| M3: Dashboard | Password-gated overview: counts, star chart, feedback inbox. |
| M4: QR + Posh pilot | QR generated, Posh Dental configured, card at the front desk, first real ratings. |
| M5 (Phase 2): Admin + auth + SMS | Add businesses via UI, real logins, send requests by SMS/email. |

Ship M0 through M4 before opening Phase 2. M4 is a usable product for one client.

---

## 14. Risks and open questions

- **Compliance drift.** The single biggest risk is the gating temptation (Section 4). Keep the open funnel. Don't let a client talk you into hiding the Google link from unhappy raters without understanding the exposure.
- **Free-tier data loss.** The Render free Postgres 30-day deletion will bite if a demo quietly becomes a real client. Set a reminder to upgrade the moment Posh goes live.
- **Low customer completion.** People are lazy on their phones. The rating page has to be one screen, one tap. Watch the click-through-to-Google number; if it's low, the friction is in the copy or the load time.
- **Google link correctness.** A wrong Place ID sends customers to the wrong listing. Verify each business's link by testing it on a phone before printing anything.
- **Open question:** table tent QR at checkout vs. SMS after the visit vs. both? SMS (Phase 2) converts better but costs per message. Decide per client.
- **Open question:** should the owner dashboard show the private negative comments verbatim, or just counts? Verbatim is more useful but raises the sensitivity of the data. Leaning verbatim, owner-only.

---

## Appendix A — Getting a business's Google review link

The funnel needs one link per business. Two ways to get it, no API required:

1. **From the business's Google profile (easiest).** In the Google Business Profile, there's a "Get more reviews" panel that gives a short share link (looks like `g.page/r/…/review`). Copy it into `google_review_url`.
2. **Construct it from the Place ID.** Find the business's Place ID (Google's Place ID Finder), then the write-review deep link is:
   `https://search.google.com/local/writereview?placeid=PLACE_ID`

Test the final link on an actual phone before storing it. It should open the Google review composer for the correct business.

## Appendix B — CLAUDE.md starter (put this at the repo root)

```
# RetroActive Reviews — project context for Claude Code

Stack: Next.js (App Router) + TypeScript + Prisma + PostgreSQL. Tailwind for styling.
Deploy target: Render (Web Service + Render Postgres). Email via Resend.

## Non-negotiable product rules
- This app NEVER generates, drafts, or posts review text. It routes customers to Google's own review composer.
- The Google review link must be reachable at EVERY star rating. Do not hide it from low raters (that's "review gating" and it's against Google/FTC rules).
- Private feedback is owner-only: stored in DB + emailed to owner, never published.
- Secrets live in Render env vars, never in git.

Build in the order defined in PRD.md Section 13 (M0 -> M4). Small commits.
```
