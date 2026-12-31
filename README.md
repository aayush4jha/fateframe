# FATEFRAME

> Your 2027 Is Waiting. A cinematic, viral New Year 2027 prediction experience — no signup, no data stored, 20 seconds from click to share.

## What it is

A one-click experience:

1. Visitor lands on a cinematic page.
2. Clicks **REVEAL MY 2027**.
3. Front-facing camera opens with a futuristic scanning animation.
4. One of 30+ unique archetypes is revealed.
5. A premium poster is exported (with or without their face, Story or Square).
6. Share options light up — WhatsApp, Instagram, X, Facebook, native share, copy link.

No signup. No email. No account. Nothing is uploaded.

## Tech

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + **Framer Motion** + **Lucide**
- **Supabase (Postgres)** for anonymous analytics
- **html-to-image** for client-side PNG poster generation
- Optional server-side rate limiting and country detection (works on Vercel out of the box)

## Local setup

```bash
# 1. Install
npm install

# 2. Set up env (optional for local dev — the app runs fine without Supabase,
#    stats just stay at zero)
cp .env.example .env.local
# fill in Supabase keys and an ADMIN_PASSWORD

# 3. Run
npm run dev
```

Open http://localhost:3000.

## Supabase setup

1. Create a new Supabase project.
2. In the SQL editor, run [`supabase/schema.sql`](./supabase/schema.sql).
3. In your project settings copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (reserved; the app currently only uses the service-role key server-side)
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` **(server only, never expose)**
4. Choose a strong `ADMIN_PASSWORD`.
5. Row Level Security is enabled on every table; only the service-role key (server-only) can write or read analytics.

The app never stores selfies. The camera stream stays in-browser and is discarded when the user leaves.

## Deploying on Vercel

1. Push this repo to GitHub.
2. Import the project on [vercel.com/new](https://vercel.com/new).
3. In **Settings → Environment Variables** add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD`
4. Deploy.

Vercel attaches geo headers automatically (`x-vercel-ip-country`) — no extra config needed for country analytics.

## Admin dashboard

Go to `/admin` and enter your `ADMIN_PASSWORD`. The dashboard shows:

- Overview: total and 24h visitors, predictions, exports and shares
- Live-now (sessions active in last 5 minutes)
- Visitor → Prediction and Prediction → Export funnel conversion
- Camera consent: allowed vs denied
- Export breakdown: with-face, without-face, story, square (each tracked separately)
- Top archetypes (24h)
- Top countries (coarse, no IP stored — only hash)
- Device split
- Landing-view trend (24h hourly histogram)
- CSV download for every event table

Session cookie expires after 8 hours. There is no self-service password reset — rotate `ADMIN_PASSWORD` in Vercel and redeploy.

## Scale notes

- Prediction generation is local (no AI inference) — infinite throughput, zero per-visitor cost.
- Every analytics write goes through `/api/events/*` with per-IP token-bucket rate limiting.
- Supabase writes are batched into single rows with indexed columns; the `/api/stats` endpoint uses count-only queries (`head: true`) so the landing page stays cheap under load.
- Static landing is cacheable by the CDN; only `/api/stats` and `/api/events/*` are dynamic.
- Nothing fabricates numbers: if Supabase is not configured, the public counter stays at zero.

## Safety

- The camera is used **only** for the scanning animation. We never claim it reads the future.
- No selfie is uploaded. Poster generation happens entirely in the browser.
- All analytics use an anonymous `localStorage` UUID — no email, no phone, no name.
- IP is hashed once for rate-limiting and never persisted raw.
- The admin password lives server-side only (`ADMIN_PASSWORD` env var).

## Scripts

```bash
npm run dev     # local dev
npm run build   # production build
npm run start   # serve production build
```

## Licence

MIT. Built for a viral New Year's moment — fork, remix, ship.
