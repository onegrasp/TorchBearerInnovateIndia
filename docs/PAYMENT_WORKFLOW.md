# Payment workflow (Razorpay Standard Checkout)

1. Participant applies (`programme_applications`). Staff approve with a funding type (`admin_approve_application`): this creates an enrolment **awaiting payment** with an immutable package/price snapshot. Sponsored, scholarship and concession enrolments activate immediately.
2. Payments stay off until staff turn on `payments_enabled` for the package (after OneGrasp confirms deliverables, duration, taxes and refund terms).
3. The participant accepts the terms version shown; the server records consent and creates a Razorpay order from the snapshot price (`startEnrolmentPayment`). The browser never sends a price.
4. Checkout returns `order_id`, `payment_id`, `signature`. The server verifies the HMAC signature **and** fetches the payment from Razorpay before calling `settleOrder()`.
5. `/api/webhooks/razorpay` verifies `x-razorpay-signature` over the raw body, stores each event once by `x-razorpay-event-id` (idempotent), then calls the same `settleOrder()`.
6. `settleOrder()` checks the amount, upserts the payment, marks the order paid, activates the enrolment once (`activate_enrolment`, which also creates milestones), issues an invoice number and notifies the participant. Repeated calls are harmless.
7. Refunds are requested by finance staff in the admin panel and processed in Razorpay by a second approver.

Modes: no keys locally → built-in **simulator** (test only, refused in production); `rzp_test_` keys → Razorpay test mode; `rzp_live_` keys are refused unless `ALLOW_LIVE_PAYMENTS=yes`.

Statuses: payments `created → pending → authorized → captured → failed → refunded`; enrolments `awaiting_payment → active → in_progress → completed / withdrawn / cancelled`.
