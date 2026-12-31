# Security model

- **Row Level Security** is enabled on every table; with no matching policy, access is denied.
- **Roles and permissions**: `user_roles` (a person can hold several roles) and `role_permissions`. Helper functions `has_role()`, `has_permission()`, `is_staff()`.
- **Column-level grants** stop users from changing protected fields (verification status, onboarding status, registration status, profile audience). Staff change these through audited `admin_*` functions.
- **Server-only keys**: the service-role key and Razorpay secret are read only in server code (`import "server-only"`).
- **Confidentiality**:
  - Investors never query projects directly. `investor_discover_projects()` returns sanitised rows only to verified investors, only for screened projects whose owner opted in and gave `investor_visibility` consent. Owner and institution are never returned.
  - Introductions need the innovator's acceptance (`respond_to_introduction`).
  - Institutions see students only via `institution_students()`: their own institution, students who consented, no contact details or dates of birth.
  - Evaluators see only assigned projects, must declare conflicts before submitting, and cannot score after declaring a conflict.
- **Minors**: no guardian consent step (removed at the owner's request). Their projects are never shown to investors and their contact details are never shared.
- **Files**: private buckets (`project-documents`, `verification-documents`) with per-user folders; public `media-library` writable only by media staff.
- **Audit**: `audit_logs` records verification, onboarding, project status, decisions, enrolment activation, and role changes.
- **Web**: CSP and security headers in `next.config.ts`; rate limits on register, login, password reset and contact (in-memory; use Redis when running more than one instance); honeypot on the contact form; CSV exports guard against formula injection.

Tested by `tests/integration/rls.test.ts` (anonymous, individual, institution, investor and evaluator cases).

Before launch: legal review (DPDP Act, child data, consumer, payments, tax), encrypted backups with a restore test, Sentry, malware scanning for uploads, and an incident-response contact.
