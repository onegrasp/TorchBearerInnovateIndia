# Test plan

Automated now:
- `npm test`: registration validation (minors, "Other" institution, mobile format), CSV round-trip and formula guard, rupee formatting, Razorpay checkout and webhook signatures.
- `npm run test:db`: 20 RLS cases — anonymous access, own-data isolation, status-transition guards, self-promotion attempts, enrolment and order protection, minor event block, capacity waitlist, institution scoping, investor verification and confidentiality, introduction consent, judge conflicts.
- `tests/e2e/register-individual.mjs`: homepage modal → three steps → dashboard.
- `tests/e2e/full-journey.mjs`: event booking → admin check-in → project submission → admin screening and judge assignment → judge conflict declaration and scoring → decision with released feedback and programme recommendation → participant accepts → admin approves → simulated payment → active enrolment with milestones → investor introduction accepted by the innovator.

Still to add before launch: Playwright in CI, mobile viewport checks at 360/390/768/1024/1440, accessibility audit (axe), duplicate/delayed webhook tests against Razorpay test mode, file upload tests, load test of registration, backup restore drill.
