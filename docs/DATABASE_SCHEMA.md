# Database schema (Supabase PostgreSQL)

Migrations: `supabase/migrations/2026122300*`. All tables use UUID keys, timestamps, constrained status values and RLS.

| Group | Tables |
| --- | --- |
| Identity and access | `profiles`, `user_roles`, `role_permissions`, `consents`, `audit_logs` |
| Investors | `investor_profiles`, `investor_preferences` (private range), `investor_verification_documents` |
| Institutions | `institutions` (directory + onboarding workflow), `institution_contacts`, `institution_members`, `institution_invitation_codes`, `institution_verification_records`, `institution_import_batches` |
| Individuals | `individual_profiles`, `guardian_consents`, `discovery_progress` |
| Innovation | `innovation_projects` (YGIC pipeline status), `project_team_members`, `project_status_history`, `project_feedback` |
| Evaluation | `evaluation_rubrics`, `evaluation_criteria`, `reviewer_assignments`, `conflict_declarations`, `evaluation_scores`, `evaluation_decisions` |
| Events | `events`, `event_speakers`, `event_registrations` (QR ticket code) |
| Programme | `programmes`, `programme_packages`, `package_components`, `programme_batches`, `programme_applications`, `programme_recommendations`, `programme_enrolments`, `programme_milestones` |
| Payments | `orders`, `payments`, `payment_webhook_events`, `invoices`, `refunds` |
| Connections | `saved_projects`, `investor_introductions` |
| Content | `certificates`, `media_assets`, `impact_targets`, `faq_items`, `site_settings`, `support_tickets`, `notifications`, `message_outbox` |

Key functions: `complete_registration` (service role, atomic sign-up), `register_for_event`, `check_in_ticket`, `declare_conflict`, `submit_review`, `project_scores`, `admin_record_decision`, `respond_to_recommendation`, `admin_approve_application`, `activate_enrolment` (service role), `investor_discover_projects`, `institution_students`, `search_institutions`, `verify_certificate`, `admin_overview`.

Planned for version 2 (plan sections 9 and 22): DOI records and deposits, publication submissions, documentary tracker, scholarship opportunities, mentor sessions, message threads. The programme milestones already track each component's status.
