# LiveLab

Request intake, routing & launch-trigger tracker for bachirloum.com — a
Next.js (App Router) rebuild of the `livelab-intake.jsx` prototype, backed by
Supabase.

## Stack

- **Next.js 14** (App Router, Server Actions, TypeScript)
- **Supabase** (Postgres + Auth) — data storage and the single admin login
- **Resend** — email notification when a request category hits the 3-request
  launch threshold

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/schema.sql` from this repo. It
   creates `requests`, `programs`, and `threshold_notifications`, with Row
   Level Security enabled and **no** public policies — every read/write goes
   through the server using the service-role key, so request data (names,
   contacts) is never reachable from the browser or the anon API key.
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

Visit `http://localhost:3000` for the request form, `/programs` for the
public programs page, and `/admin` for the admin login (redirects to
`/admin/dashboard` once signed in).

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
