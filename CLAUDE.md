# CLAUDE.md — Torchbearer Innovate India

Read this and `docs/` before changing anything. The product spec is OneGrasp's build plan ("Torchbearer Innovate India — end-to-end product … plan"). Work one tested module at a time.

## Product rules (never break)
- Three public entry points only: Investors, Institutions, Individuals. Keep registration short; collect more later.
- Every dashboard shows one clear next action. No empty or fake metrics; all numbers come from the database.
- Never imply investment, scholarships, publication, conference acceptance, DOI, selection or awards are guaranteed.
- Individuals (₹2,000), institutions and investors (₹30,000 each) pay a registration fee per monthly YGIC, 18% GST included. Amounts come from `participation_fees`. Dashboards open after payment; students enrolled by a paid institution are covered.
- YGIC never requires paying for the Torchbearer Programme. Non-selection never creates an invoice. Recommendations are optional.
- Package price and components come from `programme_packages` / `package_components`, never hardcoded. Enrolments store an immutable snapshot.
- Enrolment activates only after server-side verification (checkout signature + gateway fetch) or webhook, never on browser success alone.
- Targets are labelled targets; results show only when marked verified.
- Real OneGrasp/YGIC media only. Image areas are labelled placeholders until assets arrive. No AI people or stock "event" photos.
- Minors: no guardian consent step (owner's decision). Never show their projects to investors; no contact details to investors or institutions.

## Architecture
- Next.js App Router. Note Next 16: `src/proxy.ts` (not middleware), async `params`/`searchParams`/`cookies()`. Cache Components are off.
- Server Actions in `src/server/actions/*` validate with Zod and use the user's Supabase session (RLS applies).
- `src/lib/supabase/admin.ts` (service role) is server-only and used only for registration, student enrolment, payments, webhooks and email.
- Emails are queued in `message_outbox` and sent by `src/lib/email` over SMTP.
- Staff changes to protected columns go through `security definer` SQL functions that check `has_permission()`.

## Database
- Migrations in `supabase/migrations`, reference data in `supabase/seed.sql`, local demo data in `scripts/seed-demo.ts`.
- RLS on every table, default deny. Permissions: `role_permissions` (`'*'` only for super_admin).
- In security-definer trigger functions use `public.is_privileged_context()`, not `current_user`.
- Consent checks inside policies must use `public.has_active_consent()` (definer) because `consents` is itself RLS-protected.
- Money in integer paise. Times stored UTC, shown in Asia/Kolkata.

## Design system
Navy `#08132A` (trust), gold `#C9A86A` (YGIC, awards), burgundy `#7A2337` (programme), warm white `#FAF8F3`, Manrope. Tokens in `src/app/globals.css`. Components in `src/components/ui`. No emoji, neon, blobs or glassmorphism. WCAG 2.2 AA: labels on every field, visible focus, status never by colour alone.

## Before you finish a change
`npm run typecheck && npm run lint && npm test && npm run test:db && npm run build`, plus the e2e script for flows you touched. Do not commit `.env*` files or push without review.
