# JogiCabs Backend

Next.js API-only backend (App Router Route Handlers) for the JogiCabs cab-hailing app, backed by Supabase Postgres via Prisma.

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. From **Project Settings → Database → Connection string**, copy the **Transaction pooler** URI (port 6543) and the **Session pooler** URI (port 5432) — not "Direct connection", which is IPv6-only and often unreachable from local networks.
3. Copy `.env.example` to `.env` and fill in `DATABASE_URL` (transaction pooler) and `DIRECT_URL` (session pooler) with your password swapped in, and generate a `JWT_SECRET` (see the comment in `.env.example` — never reuse the same secret across environments).

```bash
npm install
npx prisma migrate dev
npx tsx prisma/seed.ts
npm run dev
```

Server runs on `http://localhost:3000`.

`seed.ts` is for **local development only** (see [Going to production](#going-to-production) before deploying). Seeded local-dev logins:
- Passenger: `wanjiku.m@gmail.com` / `password123`
- Admin: `admin@jogicabs.co.ke` / `admin123`

## Data model

A single `Trip` model covers the full lifecycle — quote request, quoted, active ride, completed — filtered by `status` for each view (passenger's upcoming/past trips, admin's quotation/active/completed tabs). Deleting a `User` sets `Trip.passengerId` to `null` rather than deleting their trip history (the passenger's name/phone/email are already denormalized onto each `Trip`).

`BusinessSettings` is a singleton row (company name, support contact, notification toggles) used by the admin Settings tab.

## Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | — | Create a passenger or driver account |
| POST | `/api/auth/login` | — | Log in, returns a JWT |
| POST | `/api/quotes` | — | Request a quote (guest or logged-in passenger) |
| GET | `/api/trips?userId=&scope=upcoming\|past` | — | A passenger's trips |
| GET | `/api/drivers` | — | List drivers |
| POST | `/api/drivers` | admin | Register a new driver |
| GET | `/api/admin/requests` | admin | Pending quote requests |
| POST | `/api/admin/requests/:id/quote` | admin | Set fare/notes, moves request to quoted |
| GET | `/api/admin/trips/active` | admin | In-progress rides |
| GET | `/api/admin/trips/completed` | admin | Ride history |
| GET | `/api/admin/settings` | admin | Read business settings |
| PATCH | `/api/admin/settings` | admin | Update business settings |
| GET | `/api/users/:id` | self | Read a profile |
| PATCH | `/api/users/:id` | self | Update profile / notification prefs |
| DELETE | `/api/users/:id` | self | Delete your own account (trip history is preserved) |

Admin routes require `Authorization: Bearer <token>` for a user with `role: ADMIN`. Self routes require the token to belong to that user id.

CORS is handled in `src/proxy.ts`, allowing requests from `FRONTEND_ORIGIN` (defaults to `http://localhost:5173`).

## Going to production

Before pointing this at real users, replace the seed data with a real admin account:

```bash
npx tsx prisma/wipe-seed-data.ts
```

```bash
# bash
ADMIN_NAME="Your Name" ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="a strong password" \
  npx tsx prisma/create-admin.ts

# PowerShell
$env:ADMIN_NAME="Your Name"; $env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="a strong password"
npx tsx prisma/create-admin.ts
```

Then log in as that account and use the admin dashboard to add real drivers. Don't commit real credentials anywhere — including here.

The road-distance routing feature (`frontend`'s admin quote drawer) uses Mapbox Directions and needs a `VITE_MAPBOX_TOKEN` — see the frontend README.

## Deploying

See the [root README's Deploying section](../README.md#deploying) — `render.yaml` at the repo root is a ready-to-use Render Blueprint for this app.
