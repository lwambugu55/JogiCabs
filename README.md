# JogiCabs

A Kenya-focused cab-hailing app: passenger booking, trip history, and an admin dispatcher dashboard.

## Structure

This is a monorepo with two independent apps:

- **`frontend/`** — Vite + React + TypeScript SPA (the passenger/admin UI). Runs on `http://localhost:5173`.
- **`backend/`** — Next.js API-only app (Route Handlers) backed by Supabase Postgres via Prisma. Runs on `http://localhost:3000`.

The frontend calls the backend directly for auth, quotes, trips, drivers, and admin actions (see `frontend/src/lib/api.ts`).

## Getting started

### Backend

1. Create a project at [supabase.com](https://supabase.com).
2. From **Project Settings → Database → Connection string**, copy the **Transaction pooler** URI (port 6543) and the **Session pooler** URI (port 5432) — not "Direct connection", which is IPv6-only and often unreachable from local networks.
3. Copy `.env.example` to `.env` and fill in `DATABASE_URL` (transaction pooler) and `DIRECT_URL` (session pooler) with your password swapped in, and generate a `JWT_SECRET` (see the comment in `.env.example`).

```bash
cd backend
npm install
npx prisma migrate dev
npx tsx prisma/seed.ts
npm run dev
```

`seed.ts` is for **local development only** — it fills the database with demo passengers, drivers, and trips so there's something to look at. Before launching for real, wipe it and create a real admin account instead (see [backend/README.md](backend/README.md#going-to-production)).

Seeded local-dev logins:
- Passenger: `wanjiku.m@gmail.com` / `password123`
- Admin: `admin@jogicabs.co.ke` / `admin123`

See [backend/README.md](backend/README.md) for the full API endpoint list.

### Frontend

1. Copy `.env.example` to `.env`. `VITE_API_URL` already points at the local backend; add a free [Mapbox](https://account.mapbox.com/access-tokens/) token as `VITE_MAPBOX_TOKEN` for road-distance routing in the admin dashboard (optional for everything else).

```bash
cd frontend
npm install
npm run dev
```

## Deploying

- **Frontend → Vercel**: new project rooted at `frontend/`. Vercel auto-detects Vite. Set `VITE_API_URL` (your deployed backend URL) and `VITE_MAPBOX_TOKEN` as environment variables. `frontend/vercel.json` already adds the SPA rewrite so client-side routes don't 404 on refresh.
- **Backend → Render**: `render.yaml` at the repo root is a Render Blueprint — in Render, "New +" → "Blueprint", point it at this repo, and it configures the service (root dir, build/start commands) automatically. You'll be prompted to fill in `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `FRONTEND_ORIGIN` (your deployed frontend URL), `RESEND_API_KEY`, and `MAIL_FROM` since those are secrets, not committed. Render's free tier spins down on idle, so the first request after a quiet period takes ~30–50s.
