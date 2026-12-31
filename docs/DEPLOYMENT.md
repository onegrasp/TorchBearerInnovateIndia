# Deployment (needs OneGrasp's go-ahead at each step)

1. Confirm hosting: Hostinger Node.js Web App (Business/Cloud plan) or a VPS, and DNS access for `torchbearerinnovateindia.com`.
2. Create a Supabase project (region: Mumbai `ap-south-1`). Apply migrations: `npx supabase link` then `npx supabase db push`. Do **not** run `scripts/seed-demo.ts` in production.
3. Supabase Auth: set Site URL and redirect URL `https://<domain>/auth/confirm`; enable email confirmations; set up SMTP (Resend or Amazon SES) for auth emails.
4. Create a super admin: register normally, then in the SQL editor `insert into user_roles (user_id, role) select id, 'super_admin' from profiles where email = '<owner email>';`
5. Push the code to a **private** GitHub repository `torchbearer-innovate-india`.
6. Hostinger: connect the repository, Node 22, build `npm ci && npm run build`, start `npm start`. Add the variables from `.env.example`.
7. Razorpay: start with `rzp_test_` keys on staging; add a webhook to `https://<domain>/api/webhooks/razorpay` for `payment.captured`, `payment.failed`, `order.paid` with the webhook secret.
8. Email: set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` and `SUPPORT_EMAIL` in Hostinger, and put the same mailbox in Supabase Auth's SMTP settings.
9. Set the Razorpay keys before launching: without them nobody can pay, so no account can be activated.
10. Test on staging: registration for all three roles, RLS tests, uploads, the full journey, payments (success, failure, closed window, duplicate webhook).
11. Point the domain, enable SSL, backups and monitoring, then deploy production.
