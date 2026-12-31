import "server-only";
import { after } from "next/server";
import { processOutbox } from "./outbox";

/** Send queued emails right after the current response, without making the visitor wait. */
export function flushEmailSoon() {
  try {
    after(async () => { await processOutbox().catch((e) => console.error("email flush failed", e)); });
  } catch {
    // Outside a request (scripts, tests): the once-a-minute sender picks the queue up.
  }
}
