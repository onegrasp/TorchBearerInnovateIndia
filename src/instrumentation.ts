/** Once a minute, send queued emails and retry failed ones (one Node process, no cron needed). */
export async function register() {
  // The import must sit inside this check, or it is also bundled for the edge runtime.
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { processOutbox } = await import("@/lib/email/outbox");
    const timer = setInterval(() => { processOutbox().catch((e) => console.error("email queue failed", e)); }, 60_000);
    timer.unref();
  }
}
