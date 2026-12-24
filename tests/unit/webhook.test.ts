import crypto from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

type Row = Record<string, unknown>;
const tables: Record<string, Row[]> = {};
let activationFails = false;
let activations = 0;

// Minimal in-memory stand-in for the service-role client.
const unique: Record<string, string> = { payment_webhook_events: "event_id", invoices: "order_id" };
function from(name: string) {
  const rows = (tables[name] ??= []);
  let filter: [string, unknown] | null = null;
  let patch: Row | null = null;
  const match = () => rows.filter((r) => !filter || r[filter[0]] === filter[1]);
  const q = {
    select: () => q,
    eq: (k: string, v: unknown) => { filter = [k, v]; return q; },
    update: (p: Row) => { patch = p; return q; },
    maybeSingle: async () => ({ data: match()[0] ?? null, error: null }),
    insert: async (r: Row) => {
      const key = unique[name];
      if (key && rows.some((x) => x[key] === r[key])) return { error: { code: "23505", message: "duplicate" } };
      rows.push({ ...r });
      return { error: null };
    },
    upsert: async (r: Row) => {
      const found = rows.find((x) => x.razorpay_payment_id === r.razorpay_payment_id);
      if (found) Object.assign(found, r); else rows.push({ ...r });
      return { error: null };
    },
    then: (resolve: (v: { error: null }) => void) => { if (patch) match().forEach((r) => Object.assign(r, patch)); resolve({ error: null }); },
  };
  return q;
}
const rpc = async (fn: string) => {
  if (fn === "next_invoice_number") return { data: "TII-TEST-000001", error: null };
  if (activationFails) return { error: { message: "db down" } };
  activations += 1;
  return { error: null };
};

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ from, rpc }) }));

const SECRET = "test-webhook-secret";
async function deliver(event: string, status: string, eventId: string) {
  const { POST } = await import("@/app/api/webhooks/razorpay/route");
  const body = JSON.stringify({ event, payload: { payment: { entity: { id: "pay_1", order_id: "order_1", status, amount: 500 } } } });
  const signature = crypto.createHmac("sha256", SECRET).update(body).digest("hex");
  return POST(new Request("http://test/api/webhooks/razorpay", { method: "POST", body, headers: { "x-razorpay-signature": signature, "x-razorpay-event-id": eventId } }) as NextRequest);
}

beforeEach(() => {
  process.env.RAZORPAY_WEBHOOK_SECRET = SECRET;
  activationFails = false;
  activations = 0;
  for (const k of Object.keys(tables)) delete tables[k];
  tables.orders = [{ id: "o1", razorpay_order_id: "order_1", amount_paise: 500, status: "attempted", enrolment_id: "e1", user_id: "u1", snapshot: {} }];
});

describe("Razorpay webhook", () => {
  it("processes a redelivery after a failed attempt", async () => {
    activationFails = true;
    expect((await deliver("payment.captured", "captured", "evt_1")).status).toBe(500);
    expect(tables.invoices ?? []).toHaveLength(0);

    activationFails = false;
    expect(await (await deliver("payment.captured", "captured", "evt_1")).json()).toEqual({ status: "ok" });
    expect(activations).toBe(1);
    expect(tables.invoices).toHaveLength(1);
  });

  it("ignores a repeat of an event that finished", async () => {
    await deliver("payment.captured", "captured", "evt_1");
    expect(await (await deliver("payment.captured", "captured", "evt_1")).json()).toEqual({ status: "duplicate" });
    expect(tables.invoices).toHaveLength(1);
  });

  it("does not downgrade a captured payment on a late authorized event", async () => {
    await deliver("payment.captured", "captured", "evt_1");
    await deliver("payment.authorized", "authorized", "evt_2");
    expect(tables.payments[0].status).toBe("captured");
  });
});
