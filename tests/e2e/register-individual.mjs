// E2E: individual registration through the homepage modal, then the dashboard.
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
await page.getByRole("button", { name: "Register as an individual" }).first().click();
const dlg = page.getByRole("dialog");
await dlg.getByLabel(/Full name/).fill("Priya Test");
await dlg.getByLabel(/^Email/).fill(email);
await dlg.getByLabel(/Mobile/).fill("+91 98765 43210");
await dlg.getByLabel(/Create a password/).fill("Secret123x");
await dlg.getByRole("button", { name: /Continue/ }).click();
await dlg.getByLabel(/What describes you best/).selectOption("college_student");
await dlg.getByLabel(/Date of birth/).fill("2003-04-05");
await dlg.getByLabel(/^State/).selectOption("Telangana");
await dlg.getByLabel(/^District/).fill("Hyderabad");
await dlg.getByText("Yes, I have one").click();
await dlg.getByPlaceholder(/Type the name/).fill("Osmania");
await page.waitForTimeout(600);
await dlg.getByRole("option", { name: /Osmania University/ }).click();

await dlg.getByRole("button", { name: /Continue/ }).click();
await dlg.getByText(/I have read and accept/).click();

await dlg.getByRole("button", { name: /Create my account/ }).click();
await page.waitForURL(/dashboard\/individual/, { timeout: 30000 });
await page.waitForLoadState("networkidle");
await page.screenshot({ path: `${shots}/e2e-dashboard.png`, timeout: 60000 });
console.log(JSON.stringify({ ok: true, url: page.url(), email, errors: errs }));
await ctx.close(); await browser.close();
