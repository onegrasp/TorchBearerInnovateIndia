# Torchbearer Innovate India

The web platform for Torchbearer Innovate India by OneGrasp: public website, registration for investors, institutions and individuals, role dashboards, YGIC events and judging, the Torchbearer Programme with Razorpay payments, and the admin control centre.

Stack: Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Supabase (PostgreSQL, Auth, Storage, Row Level Security) · Razorpay · Zod.

## Run it on your computer (Windows)

Keep the project on the E: drive (C: is short of space).

1. Install **Node.js 22 LTS**, **Git**, and **Docker Desktop** (Docker runs the local database).
2. Copy the project folder to `E:\torchbearer-app` and open a terminal there.
3. Install packages: `npm install`
4. Start the local database: `npx supabase start` (first run downloads images; takes a few minutes).
   Then `npx supabase status -o env` shows the local URL and keys.
5. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` from step 4.
6. Create the tables and reference data: `npx supabase db reset`
7. Add demo accounts and sample data (local only): `npm run seed:demo`
8. Start the app: `npm run dev` and open http://localhost:3000

Demo accounts (password `Demo@12345`): `admin@demo.local`, `student@demo.local`, `investor@demo.local`, `institution@demo.local`, `judge@demo.local`.

Local emails from Supabase Auth (confirmations, password reset) can be read in Mailpit at http://127.0.0.1:54324.

The app's own emails (welcome, receipt and ID pass, student invite, support) go over SMTP. Set the `SMTP_*` variables in `.env.local`; without them they wait in the `message_outbox` table.

## Checks

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (validation, CSV, payment signatures) |
| `npm run test:db` | Row Level Security tests against the local database (20 cases) |
| `node tests/e2e/full-journey.mjs` | Browser test of the whole YGIC → programme → payment journey |
| `npm run build` | Production build |

## Where things are

See `CLAUDE.md` for the rules and `docs/` for the database, security, payments, deployment and test plan.
