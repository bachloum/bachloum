# LiveLab

Global demand-sensing lab for a federation of delivery organizations — a
Next.js (App Router) app, backed by Supabase. LiveLab senses demand
everywhere, pilots programs, and graduates the winners to the right regional
organization. Jaambar Academy (jaambaracademy.org, West Africa) is the first
and currently only federation org; four more are planned (Wigo Africa, Salaam
Internationals, Pioneer Internationales, Spectrum).

## Stack

- **Next.js 14** (App Router, Server Actions, TypeScript)
- **Supabase** (Postgres + Auth) — data storage and the single admin login
- **Resend** — email notification when a request category hits the 3-request
  launch threshold

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql` from this repo. It
   creates `requests`, `programs`, `threshold_notifications`, `jaambar_catalog`,
   `perspectives`, `proposals`, and `feedback_responses`, with Row Level
   Security enabled and **no** public policies — every read/write goes
   through the server using the service-role key, so request/proposal data
   (names, contacts, credentials) is never reachable from the browser or the
   anon API key. The script is idempotent (safe to re-run after pulling
   updates — it only adds tables/columns that don't exist yet).
3. Create the admin account: **Authentication → Users → Add user**, email +
   password. This email must match `ADMIN_EMAIL` below — that's what gates
   `/admin/*`.
4. Grab your keys from **Project Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, never
     exposed to the client — keep it out of any `NEXT_PUBLIC_*` variable)

## 2. Resend setup

1. Create an account at [resend.com](https://resend.com) and verify a sending
   domain (or use their shared test domain while testing).
2. Create an API key → `RESEND_API_KEY`.
3. Set `RESEND_FROM_EMAIL` to an address on your verified domain, e.g.
   `LiveLab <notify@bachirloum.com>`.

## 3. Environment variables

Copy `.env.example` to `.env.local` for local dev and fill in the values from
steps 1–2, plus:

- `ADMIN_EMAIL` — the admin's email (must match the Supabase Auth user)
- `NEXT_PUBLIC_SITE_URL` — `https://livelab.bachirloum.com` in production

## 4. Local development

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` for the request form, `/propose` for the
"propose a program" form, `/programs` for the public programs page
(running pilots + graduated programs), `/feedback/[token]` for a pilot's
participant feedback form, and `/admin` for the admin login (redirects to
`/admin/dashboard` once signed in — from there, `/admin/proposals` and
`/admin/config` are one click away).

## 5. Deploy to Vercel

1. Push this repo to GitHub (already done if you're reading this from the
   repo).
2. In the [Vercel dashboard](https://vercel.com/new), import the repo.
3. In **Project Settings → Environment Variables**, add every variable from
   `.env.example` (for Production, and Preview if you want preview
   deployments to work) with your real values.
4. Deploy. Vercel builds and serves the app; no database migration step is
   needed beyond the SQL you already ran in Supabase.
5. **Add the custom domain**: Project Settings → Domains → add
   `livelab.bachirloum.com`. Vercel will show you the exact DNS record it
   expects (usually a `CNAME`), but concretely:

   | Type  | Name (host) | Value                |
   |-------|-------------|-----------------------|
   | CNAME | `livelab`   | `cname.vercel-dns.com` |

   Add that record at your DNS provider for `bachirloum.com`. If your DNS
   provider doesn't support proxying/flattening a CNAME at a subdomain (most
   don't need anything special for a subdomain like `livelab`), this just
   works — it's only apex/root domains (`bachirloum.com` itself) that
   sometimes need an `A`/`ALIAS` record instead. Propagation is usually
   minutes, occasionally up to a few hours.
6. Once the domain shows "Valid Configuration" in Vercel, set
   `NEXT_PUBLIC_SITE_URL=https://livelab.bachirloum.com` in the env vars (used
   in the notification email) and redeploy.

Geo-based country detection uses Vercel's `x-vercel-ip-country` request
header automatically in production — no extra setup needed. Locally it will
be empty and the country field simply starts blank (still editable).

## Federation concepts

- **Jaambar routing.** A request whose category is in `jaambar_catalog`
  (admin-editable, `/admin/config`) is routed `jaambar` instead of
  core/redirect/external: it's logged as demand like any other request, but
  the requester is told the program already runs permanently at Jaambar
  Academy, with a link. **The seed mapping in `schema.sql` is a starting
  guess**, pairing LiveLab's 8 existing categories against Jaambar's 7 named
  permanent programs (Développement Professionnel, Finance Halal & Éthique,
  Santé Mentale & Bien-être, Jaam — Gestion Relationnelle, Ihsan — Croissance
  Éthique, Acquisition de Compétences, Programme Langues FR/EN/ES/DE) —
  `entrepreneurship` is deliberately left out since it isn't on Jaambar's
  catalog. Review/edit this mapping in `/admin/config`; it's the whole reason
  that page exists.
- **Program lifecycle.** `pilot → graduated | closed`. Graduated programs
  are never deleted — they show up permanently on `/programs` under
  "Diplômés du Lab" with "Now deployed at [org]" + a link.
- **Launch origin.** Every program stores how it was launched — `threshold`
  (reached 3 requests), `override` (admin launched early), or `manual` (added
  outside the request pipeline) — visible only in `/admin/dashboard`, with a
  running outcomes-by-origin breakdown.
- **Perspectives.** The request and proposal forms both offer a "preferred
  perspective" select (the federation's 5 lenses + "Other"), backed by the
  admin-editable `perspectives` table. Only Jaambar carries a real `org_url`
  today — the rest are demand-measurement labels until their org launches.
- **Propose a program.** `/propose` is a separate public form for requests
  outside any existing category. Admin triages submissions at
  `/admin/proposals` (Nouveau → En examen → Accepté/Refusé + internal notes).
  Marking one **Accepté** makes it a selectable category on the request form
  (id `proposal:<uuid>`) so demand accumulates toward the 3-request
  threshold like any other category; admin can retire it later without
  losing the historical proposal record.
- **Feedback.** Every program gets a `feedback_token` (random, generated on
  insert) — share `https://.../feedback/<token>` with participants; no login
  required. Copy the link from the program row in `/admin/dashboard`.

## Notes on scope

- Admin auth is a single Supabase Auth user gated by `ADMIN_EMAIL`; there's no
  self-serve signup or multi-admin support.
- All program creation/editing/launching/closing and all reads of raw
  request data (names, contacts) happen only inside server-side code that
  checks `ADMIN_EMAIL`, gated additionally by `middleware.ts` on every
  `/admin/*` route.
- `next` is pinned to `14.2.35`, the latest patched release on the 14.x line.
  `npm audit` still flags some advisories whose upstream fix requires the
  Next 15/16 major version (a larger migration); none of the flagged issues
  (image optimizer, pages-router i18n, websocket upgrades) apply to features
  this app uses, but plan a major-version upgrade at some point.
