# RSU Smart Library — Books and Library Lending Management System

A full-stack library lending system: public catalogue, member borrowing/returns with
fines, an admin dashboard, and a mock book store checkout. Built from the PRD adapted
from the WELI-WOSU capstone thesis (Rivers State University), with the visual design
matched to a provided Figma "RSU Smart Library" marketing/product mockup.

The Figma mockup marketed several features the PRD explicitly scopes out (AI
recommendations, QR-code scanning, a digital e-book library, push notifications,
online fine payment). The visual design — palette, typography, layout, copy structure —
is matched as closely as possible; the feature descriptions and interactive elements
describe only what's actually implemented, per the PRD's real feature set.

## Stack

- **Backend:** Node.js + Express + TypeScript, REST API
- **Database:** SQLite via Prisma (see [Assumptions](#assumptions-made) for why)
- **Auth:** JWT + bcrypt password hashing
- **Frontend:** React + TypeScript + Vite + Tailwind CSS, React Router
- **Testing:** Vitest (backend business logic + integration tests against a real test DB)

## Project layout

```
server/   Express API, Prisma schema/migrations/seed, tests
client/   React frontend (Vite)
```

## Setup

Requires Node.js 20+.

Uses [pnpm](https://pnpm.io) as the package manager. Install it with `npm install -g pnpm`
if you don't have it.

### 1. Backend

```bash
cd server
pnpm install
cp .env.example .env      # already done for you in this checkout
pnpm run db:setup         # runs migrations + seeds the database
pnpm run dev               # starts the API on http://localhost:4000
```

### 2. Frontend

In a second terminal:

```bash
cd client
pnpm install
pnpm run dev                # starts the app on http://localhost:5173
```

The Vite dev server proxies `/api/*` to `http://localhost:4000`, so just open
http://localhost:5173.

### 3. Log in

Seed data creates 5 admin and 20 member accounts. Two convenient ones:

| Role   | Username  | Password    |
|--------|-----------|-------------|
| Admin  | `admin1`  | `Admin@123` |
| Member | `member1` | `Member@123`|

## Running tests

```bash
cd server
pnpm test
```

Covers: due-date calculation, fine calculation (including rounding/edge cases), the
3-loan borrow limit (including boundary and "unblocks after return" cases), copy
availability enforcement, and automatic overdue-status flagging. Tests run against a
disposable SQLite database (`server/prisma/test.db`), separate from your dev data.

## Building for production

```bash
cd server && pnpm run build && pnpm start   # compiles to dist/ and runs it
cd client && pnpm run build                 # outputs static assets to client/dist/
```

The client build is a static SPA — serve `client/dist/` from any static host or
reverse proxy, with `/api` routed to the Express server's port (see `PORT` in
`server/.env`).

## Assumptions made

The PRD flagged several open questions for the stakeholder (section 12) and told the
agent to pick a reasonable default and note it here if not blocking. Defaults used:

1. **Loan period:** 14 days (configurable via `LOAN_PERIOD_DAYS` in `server/.env`).
2. **Fine rate:** ₦50 (Naira) per day overdue (configurable via `FINE_PER_DAY` in
   `server/.env`), matching the rate stated in the provided design. Currency formatting
   lives in one place (`client/src/lib/currency.ts`) — swap it to change currency.
3. **Online store checkout:** mock only. `POST /api/store/cart/checkout` creates an
   `order` record with a computed total; no payment gateway is integrated. Order status
   moves between `pending` / `completed` / `cancelled`, managed by admins.
4. **Database:** SQLite instead of PostgreSQL, so the whole app runs from `npm install`
   + `npm run db:setup` with zero external services. Prisma's schema/query layer is the
   same either way — swapping `provider = "sqlite"` for `"postgresql"` in
   `server/prisma/schema.prisma` and pointing `DATABASE_URL` at a Postgres instance is
   the only change needed to move to Postgres (SQLite has no native enum type, so
   role/status fields are plain strings validated at the application layer via Zod
   rather than Prisma enums — this still works unchanged on Postgres).
5. **Deployment target:** local-only. No cloud deployment config is included.
6. **Password reset email:** no real email provider is wired up. `POST
   /api/auth/request-password-reset` logs the email body to the server console via a
   stub mailer (`server/src/services/mailer.ts`) and, outside of `NODE_ENV=production`,
   also returns the raw reset token in the API response so the flow is testable without
   an inbox. Swap `sendMail()` for a real provider (SES, Postmark, etc.) before shipping
   this to real users.
7. **Borrow limit:** 3 active loans per member, per the PRD's stated default.
8. **Package manager:** pnpm. Both `package.json` files declare `pnpm.onlyBuiltDependencies`
   (for `@prisma/client`/`prisma` in the server, `esbuild` in the client) so `pnpm install`
   runs their required build scripts automatically — pnpm 10 blocks lifecycle scripts by
   default, and without this allowlist the Prisma client never gets generated and Vite's
   esbuild binary never gets installed.
9. **Book covers:** the PRD's `coverImageUrl` field stays empty for seeded books; instead
   `client/src/components/BookCover.tsx` renders a deterministic generated "cloth-bound
   hardcover" (title, author, and a Dewey-ish call number, colored by a hash of the title)
   for any book without a real cover photo. Every book gets a distinct, consistent cover
   with zero external image dependencies. Set `coverImageUrl` on a book (via the admin
   edit form) to show a real photo instead — it takes priority over the generated one.

## Notes on scope

- **Homepage vs. catalogue:** `/` is the marketing/landing page matched to the provided
  design (hero, live stats, features, how-it-works, testimonials, CTA); the actual
  book search/browse grid (PRD FR1–FR3) lives at `/catalogue`, which the hero search bar
  and suggested-search links navigate to. Guests never need to log in for either.
- **Live stats, not fake numbers:** the homepage's four stat tiles call
  `GET /api/stats/public` (no auth — aggregate counts only, no PII) instead of the
  hardcoded figures shown in the design, so the number of titles/members/active
  loans/overdue loans is always real.
- **Server-side authorization is enforced on every protected route**, not just hidden
  in the UI — verified in this build via direct `curl` calls (401 for missing auth, 403
  for wrong role) in addition to the automated test suite.
- The "return" flow supports both PRD-specified paths: members call `PATCH
  /api/loans/:id/return` to request a return (stamps `returnRequestedAt`); admins call
  the same endpoint to confirm it (calculates any fine, frees the copy, stamps
  `returnedAt`).
- Overdue status is recalculated lazily (on read of `/api/loans`, `/api/loans/mine`,
  and the overdue report) rather than via a cron job, since fines are always computed
  authoritatively at return time regardless. This keeps the demo dependency-free — wire
  `loanService.refreshOverdueStatuses()` into a scheduler if you want overdue flags to
  update without a page load.

## What wasn't verified

No browser automation tool was available in this environment, so the frontend was
verified via: a clean production build (`tsc -b && vite build`, no type errors), the
dev server serving the app and proxying `/api` correctly, and manual `curl`-driven
walkthroughs of every flow the UI depends on (register → search → borrow → hit the
3-loan limit → return; admin login → create book/copy → confirm return → waive fine →
reports; store checkout). The actual rendered UI in a browser has not been visually
inspected — if you hit a rendering issue, it's worth a first pass with browser devtools
open.


<!-- https://github.com/ZeroLight0/adaptive-chat-orb.git -->