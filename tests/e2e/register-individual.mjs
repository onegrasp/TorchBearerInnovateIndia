// E2E: individual registration from the homepage, then the dashboard.
// Run with a dev server on :3000 and a Chromium CDP endpoint on :9222 (see docs/TEST_PLAN.md).
import { chromium } from "playwright-core";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const shots = process.env.SHOTS ?? "/tmp";
const browser = await chromium.connectOverCDP(process.env.CDP ?? "http://localhost:9222");
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
const errs = []; page.on("pageerror", (e) => errs.push(e.message));
const email = `e2e-${Date.now()}@test.local`;
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.getByRole("link", { name: "Register now" }).click();
await page.getByLabel(/I am a/).selectOption("college_student");
await page.getByLabel(/Do you have an idea/).selectOption("yes");
await page.getByLabel(/Full name/).fill("Priya Test");
await page.getByLabel(/Mobile/).fill("+91 98765 43210");
await page.getByLabel(/^Email/).fill(email);
await page.getByLabel(/Create a password/).fill("Secret123x");
await page.getByLabel(/Date of birth/).fill("2003-04-05");
await page.getByText(/I accept the/).click();
await page.getByRole("button", { name: /Create my account/ }).click();
await page.waitForURL(/dashboard\/individual/, { timeout: 30000 });
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${shots}/e2e-dashboard.png`, timeout: 60000 });
console.log(JSON.stringify({ ok: true, url: page.url(), email, errors: errs }));
await ctx.close(); await browser.close();
