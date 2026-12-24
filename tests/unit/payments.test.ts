import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({}) }));
import crypto from "node:crypto";

describe("razorpay signatures", async () => {
  process.env.RAZORPAY_KEY_ID = "rzp_test_x";
  process.env.RAZORPAY_KEY_SECRET = "secret";
  process.env.RAZORPAY_WEBHOOK_SECRET = "whsec";
  const m = await import("@/lib/payments/razorpay");
  it("verifies checkout signatures and rejects tampered ones", () => {
    const sig = crypto.createHmac("sha256", "secret").update("order_1|pay_1").digest("hex");
    expect(m.verifyCheckoutSignature("order_1", "pay_1", sig)).toBe(true);
    expect(m.verifyCheckoutSignature("order_1", "pay_2", sig)).toBe(false);
  });
  it("verifies webhook signatures over the raw body", () => {
    const body = JSON.stringify({ event: "payment.captured" });
    const sig = crypto.createHmac("sha256", "whsec").update(body).digest("hex");
    expect(m.verifyWebhookSignature(body, sig)).toBe(true);
    expect(m.verifyWebhookSignature(body + " ", sig)).toBe(false);
  });
});
