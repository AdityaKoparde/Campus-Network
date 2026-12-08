# Campus Network

**A risograph-styled noticeboard where students post the assignment, lab record or problem set they are stuck on — and a classmate picks it up.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres_·_Auth_·_Storage-3FCF8E?logo=supabase&logoColor=white)
![No payment gateway](https://img.shields.io/badge/payments-none_by_design-1E1E1E)

Campus Network is a small, self-hostable web app for one campus at a time. A student
pins a ticket with a photo of the actual paper; a classmate from the same college raises
a hand; they agree on the details in a private thread, settle by cash, a UPI transfer
between two people, a favour, or for free, and then leave a mark on each other's card.

It is built for **Visvesvaraya Technological University (VTU), Belagavi** and ships with
the real VTU B.E. 2022-scheme subject list for the CSE stream, so tickets point at
`BCS403` rather than at a free-text subject.

---

## Table of contents

- [Why it exists](#why-it-exists)
- [Features](#features)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Getting started](#getting-started)
- [Database setup](#database-setup)
- [Environment variables](#environment-variables)
- [Deployment](#deployment)
- [Using it for your own campus](#using-it-for-your-own-campus)
- [Project structure](#project-structure)
- [Security model](#security-model)
- [Limitations and roadmap](#limitations-and-roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Why it exists

Every engineering campus has the same invisible market: half the class is stuck on
record #3 of the DBMS lab, and the other half finished it last week. That trade happens
today in WhatsApp groups — a photo lost in 400 messages, no idea who is actually
reliable, and a payment arranged by screenshot.

Campus Network gives it a board: one ticket per ask, one photo of the paper, a private
thread for the details, and a public record of who showed up.

Three deliberate design decisions:

- **No payment gateway.** No wallet, no checkout, no commission. The site never touches
  money and never generates a QR code — if a UPI transfer is involved, the helper shares
  their own UPI ID or a screenshot of the QR already in their own payments app.
- **Same college first.** In-person work is visible only inside your college. Soft-copy
  ("online") work is visible across every college on the board.
- **Empty on purpose.** A fresh install has zero students, tickets, threads and reviews.
  The only seeded data is the university's published subject list.

---

## Features

**For the student posting**

- Post a request (*"I need this solved"*) or an offer (*"I can help with this"*) with
  subject code, deadline, page count, reward, and up to three photos or PDFs.
- A search-first subject picker over the real VTU catalogue — type `bcs4`, `dbms` or
  `machine` and pick from the matches; each pick becomes a removable chip.
- Reward modes: fixed cash, UPI, barter (*"my OS record for your DBMS record"*), or free.
- Review hands, accept one, and settle — with a per-ticket private thread for negotiation.

**For the student helping**

- Filter the board by college, department, subject, reward type and deadline; save a
  search and get notified when a new ticket matches it.
- A dashboard with the tickets you posted, the hands you raised, your accepted work and
  your notifications.
- Share a progress photo or a QR screenshot in the thread — uploads are compressed in
  the browser and served through short-lived signed URLs.

**Under the hood**

- Server-side email magic-link sign-in (no passwords) with a PKCE callback route, plus
  optional Google One Tap with nonce-checked ID tokens.
- Row Level Security on every table: reads are public to signed-in students, writes are
  scoped to the owner or the two thread participants.
- Realtime updates on messages, hands and notifications.
- Private storage buckets with MIME and size allow-lists — no public file URLs.
- A localStorage-backed fallback store so the whole app is clickable before any backend
  exists.

<!--
Screenshots go here. Add them to docs/screenshots/ and use a table:

| Landing | Board | Ticket + thread |
| --- | --- | --- |
| ![Landing](docs/screenshots/landing.png) | ![Board](docs/screenshots/browse.png) | ![Ticket](docs/screenshots/ticket.png) |
-->

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, React Server Components) |
| UI | React 19, Tailwind CSS v4, Radix UI primitives, lucide-react, sonner |
| Language | TypeScript 5 (strict) |
| Backend | Supabase — Postgres, Row Level Security, Auth, Storage, Realtime |
| Auth | Supabase email magic link via `@supabase/ssr` + `/auth/callback` |
| State | React context over a pluggable store (`supabase-store` or `demo-store`) |
| Hosting | Anything that runs Next.js — Vercel is the zero-config path |

No ORM, no component library dependency beyond Radix primitives, no state manager.
The design system (risograph palette, paper grain, stamps, halftone) is plain CSS in
`app/globals.css`.

---

## How it works

```
┌──────────────┐   magic link    ┌────────────────┐
│  Student     │ ──────────────► │ /auth/callback │ ──► session cookie
└──────┬───────┘                 └────────────────┘
       │
       │  reads / writes through a typed store
       ▼
┌──────────────────────┐   no keys → localStorage (single browser)
│ lib/store.tsx        │   keys present → Supabase
└──────────┬───────────┘
           │
           ▼
┌──────────────────────────────────────────────────────────────┐
│ Supabase                                                     │
│  students · courses · requests · claims · messages           │
│  reviews · saved_searches · notifications                    │
│  RLS + triggers + private storage buckets + realtime         │
└──────────────────────────────────────────────────────────────┘
```

The store interface in `lib/types.ts` is the seam: components never import Supabase
directly. `lib/demo-store.ts` implements it against `localStorage`, and
`lib/supabase-store.ts` implements it against Postgres, RPCs and Storage. That is why
the app runs with no configuration and why swapping the backend does not touch the UI.

Configuration decides the mode: **both** public Supabase variables set → real backend;
otherwise the browser board. There is no partial state.

---

## Getting started

**Requirements:** Node.js 20 or newer and npm.

```bash
git clone https://github.com/<your-username>/campus-network.git
cd campus-network
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. With `.env.local` left empty the app runs in local mode:
you create a card on first visit, the board starts empty, and everything is stored in
your browser under the `campus-network/demo/v1` key. Delete that key to start over.

Available scripts:

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |

---

## Database setup

`supabase/schema.sql` is the entire backend in one idempotent file: extensions, tables,
constraints, indexes, RLS policies, triggers, RPCs, storage buckets, realtime
publications and the course catalogue. Re-running it is safe.

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the whole file, run it once. It creates the eight tables,
   the `public.student_upi()` RPC, the private `notes` and `threads` buckets, realtime on
   `messages` / `claims` / `notifications`, and the 128 VTU course rows.
3. Under **Project Settings → API**, copy the **Project URL** and the **anon public**
   key into `.env.local`.
4. Under **Authentication → URL Configuration**, set the Site URL to your deployed
   origin and add redirect URLs for `http://localhost:3000/**` and your production
   domain (`/auth/callback` is covered by the wildcard).
5. Sign in once, create a card, post a ticket. That single loop exercises Auth, RLS,
   Storage and the session cookie.

The default Supabase mail sender is rate-limited and meant for testing. Configure SMTP
before opening the board to a real campus, or magic links will arrive late or not at all.

### Google One Tap (optional)

Email links work without any of this. To also show "Continue with Google":

1. Google Cloud Console → **APIs & Services → Credentials → Create client ID → Web
   application**. Add `http://localhost:3000` and your production origin under
   **Authorized JavaScript origins**.
2. Under **Authorized redirect URIs** add the callback URL shown on
   **Supabase → Authentication → Providers → Google**, which looks like
   `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Paste that client's **Client ID** and **Client secret** into the Google provider in
   Supabase and enable it.
4. Put the same client ID in `NEXT_PUBLIC_GOOGLE_CLIENT_ID` locally and in Vercel.

`components/google-one-tap.tsx` renders Google's own prompt and button on `/signin` and
hands the resulting ID token to `supabase.auth.signInWithIdToken`. Every attempt uses a
fresh nonce: Google is given its SHA-256 hex, Supabase is given the raw value, and Auth
rejects the token if the two do not match. With the variable empty, the component, its
script and the Google entries in the Content-Security-Policy are all switched off.

### OAuth server (optional)

If you switch on **Authentication → OAuth Server** so other apps can sign students in
with their Campus Network account, Supabase needs an authorization screen. This
repository implements one at `/oauth/consent`, the default authorization path:

- It requires a session; signed-out visitors go to `/signin` with the request preserved
  in a same-site `next` parameter.
- It shows the requesting app, your account, that app's registered redirect URI and the
  scopes it asked for, then approves or denies through
  `supabase.auth.oauth.approveAuthorization` / `denyAuthorization`.
- The redirect after a decision is returned by Supabase Auth, never read from the query
  string, so the page cannot be pointed at another site.

Register the third-party app under **Authentication → OAuth Apps** with exact callback
URLs — OAuth client redirect URIs do not accept wildcards. If you do not intend to be an
identity provider for other apps, leave the OAuth Server toggle off: it is unrelated to
Google sign-in.

---

## Environment variables

Two required for Supabase mode, both public and read at build time, plus one optional:

| Variable | Example | Where to find it |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://abcdefghijkl.supabase.co` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi…` (anon public) | Supabase → Project Settings → API |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` *(optional)* | `1234-abc.apps.googleusercontent.com` | Google Cloud Console → Credentials |

Never add `SUPABASE_SERVICE_ROLE_KEY`, the database password or a JWT secret — nothing
in this app reads them, and the service role bypasses RLS. The anon key is protected by
Row Level Security, not by secrecy; if a query is refused, fix the policy rather than
disabling RLS.

---

## Deployment

The app is a standard Next.js deployment — no custom server, no background workers.

**Vercel**

1. Push the repository to GitHub.
2. **Add New → Project → Import** the repository. The Next.js preset is detected; no
   build settings need changing.
3. Add both variables from above for **Production** and **Preview**.
4. Deploy, then put the resulting URL into Supabase → Authentication → URL Configuration.
5. Redeploy whenever you rotate the variables — they are inlined at build time.

**Self-hosting** works anywhere Node.js runs: `npm run build && npm start`, behind TLS
with the same environment variables. Keep the Supabase project reachable from the
server and from the browser, since the client library talks to it directly.

---

## Using it for your own campus

You do not need to touch the UI to rebrand the board. Start with `lib/site.ts`:

```ts
export const SITE = { name: "Campus Network", tagline: "…" };
export const CAMPUS = { college: "…", short: "…", city: "…" };

export const COLLEGES = [ /* your college first, then nearby ones */ ];
export const COURSES  = [ /* { code, title, department } */ ];
```

- `COLLEGES[0]` is the default in the profile form, so put your own college first.
- `COURSES` ships with the **VTU B.E. 2022 scheme, CSE stream, semesters I–VIII** — 128
  codes and titles copied verbatim from the schemes published on
  [vtu.ac.in](https://vtu.ac.in/b-e-scheme-syllabus). Codes the scheme leaves untitled
  are omitted rather than invented. For another branch or university, replace these rows
  and mirror them in the course insert at the bottom of `supabase/schema.sql`.
- The wordmark lives in `components/site-header.tsx`; the palette, paper grain and
  halftone helpers are in `app/globals.css`; fonts are chosen once in `app/layout.tsx`.
- Changing seed or copy in local mode? Bump the `campus-network/demo/v1` key in
  `lib/demo-store.ts` so returning visitors do not keep stale data.

A quick acceptance pass after rebranding:

- [ ] `npm run typecheck` and `npm run build` pass
- [ ] `/signin` → create a card → `/browse` shows your college plus online work
- [ ] The subject picker finds a subject by code (`BCS403`) and by title (`machine`)
- [ ] `/new` posts a ticket with an attachment; the file renders from a signed URL
- [ ] `/courses` lists every code with no duplicates
- [ ] Two accounts: raise a hand, accept it, message in the thread, settle, review

---

## Project structure

```
app/
  page.tsx                 landing: hero, live board, reward modes, how it works
  browse/                  the board with college, subject, reward and deadline filters
  dashboard/               your desk: top picks, your tickets, hands, notifications
  requests/[id]/           one ticket: brief, attachments, hands, thread, reviews
  new/                     pin a request or an offer, with the paper attached
  helpers/                 browse students who can help
  courses/                 subject catalogue grouped by department, with live counts
  profile/[handle]/        a student's campus card, subjects and reviews
  signin/                  magic-link sign-in and Google One Tap
  auth/callback/           PKCE / token-hash exchange, relative redirects
  oauth/consent/           consent screen for the Supabase OAuth server
  globals.css              risograph design tokens, grain, tape, halftone
components/
  google-one-tap.tsx       Google One Tap prompt and button, nonce-checked ID tokens
  subject-picker.tsx       searchable VTU subject combobox
  chat-panel.tsx           private thread with image attachments (signed URLs)
  upi-pay.tsx              UPI ID card and payment instructions
  profile-form.tsx         campus card, UPI ID, subject pickers
  request-ticket.tsx       the pinned-ticket card
  paper.tsx                Sheet, Stamp, Avatar, Marks — the paper primitives
lib/
  site.ts                  SITE, CAMPUS, COLLEGES, COURSES  ← start here
  types.ts                 shared types and the store interface
  store.tsx                provider that picks backend by configuration
  supabase-store.ts        Supabase store, uploads, signed URLs, realtime
  demo-store.ts            localStorage store for zero-config runs
  files.ts                 browser-side image compression and limits
  seed.ts                  empty board + course catalogue
supabase/schema.sql        tables, RLS, triggers, RPCs, buckets, courses
middleware.ts              refreshes the Supabase session cookie per request
```

---

## Security model

The browser is treated as untrusted; every rule below is enforced in Postgres, not in
React.

- **Identity.** Email magic link only. RLS is enabled on all eight tables, the `anon`
  role has no table privileges, and signed-out visitors get an empty shell.
- **Profiles.** A student can only write the row matching `auth.uid()`. `email` is
  revoked from signed-in reads and never selected by the app.
- **Tickets.** Any signed-in student can read the board — that is the point of a campus
  board — but only the author can write their own ticket. A `BEFORE UPDATE` trigger
  freezes author, college, subject, side, reward and creation time, refuses to reopen a
  settled ticket, and only accepts an `accepted_helper_id` backed by an accepted hand.
  Self-accepting, repricing and reassignment are blocked at the database.
- **Threads.** Messages are readable and writable only by the two participants, sender
  identity must match the caller, and bodies are capped at 4,000 characters.
- **Notifications.** A student can notify only themselves or someone they share a ticket
  with, `href` is constrained to same-site paths, and the client runs stored hrefs
  through a same-site `safeHref()` guard.
- **Files.** Both buckets are private, served through one-hour signed URLs, with MIME and
  size allow-lists (JPEG/PNG/WebP/PDF) and a per-user folder. SVG and HTML are rejected.
- **UPI IDs.** A VPA is payment data. The column is revoked from reads and exposed one
  value at a time by `public.student_upi(id)`, which answers only for your own card or
  for the other side of an accepted ticket.
- **OAuth consent.** `/oauth/consent` requires a session and sends signed-out visitors
  through `/signin` with a same-site `next` path. The decision is recorded by Supabase
  Auth and the final redirect is the client's registered URI, so the query string can
  never choose the destination.
- **Transport.** CSP with `frame-ancestors 'none'` and a Supabase-only `connect-src`
  (plus `accounts.google.com` only when Google sign-in is configured),
  HSTS, `X-Frame-Options: DENY`, `nosniff`, strict-origin referrer policy and a
  restrictive permissions policy, all set in `next.config.ts`.

If you find a vulnerability, please open a private security advisory on the repository
rather than a public issue.

---

## Limitations and roadmap

Known and stated rather than hidden:

- `college` is a validated string from the UI list, not a foreign key — a crafted insert
  could name another college. A `colleges` table would make that a hard boundary.
- Settlement is self-reported; the site records that work was done, it cannot verify a
  transfer.
- No moderation queue or report button yet. Add one before opening a whole campus.
- Email notifications are not implemented — in-app notifications only.
- The subject catalogue covers the CSE stream of the VTU 2022 scheme, not every branch.
- Attachments: three per ticket, PDFs up to 1 MB, photos downscaled to ≤1400 px before
  upload.

Planned next: report/moderation flow, a `colleges` table, branch-agnostic catalogues, and
optional email digests.

---

## Contributing

Issues and pull requests are welcome.

1. Fork the repository and create a branch: `git checkout -b feat/your-change`.
2. `npm install`, then `npm run dev`.
3. Before opening a pull request, run `npm run typecheck` and `npm run build`.
4. If you change the schema, keep `supabase/schema.sql` idempotent and update the course
   insert when you touch `COURSES` in `lib/site.ts`.
5. Never commit `.env.local`, keys or build output.

For a UI change, a screenshot in the pull request is appreciated. For a schema change,
say which policies or triggers changed and why.

---

## License

[MIT](LICENSE) © Aditya Koparde.

---

**Not affiliated with Visvesvaraya Technological University.** Subject codes and titles
are reproduced from VTU's publicly published scheme documents so that tickets can point
at real subjects.
