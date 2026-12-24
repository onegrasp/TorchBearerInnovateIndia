// E2E: event booking -> check-in -> project submission -> judging -> decision with programme
// recommendation -> application -> approval -> simulated payment -> active enrolment -> investor intro.
// Requires: local Supabase with `npm run seed:demo`, dev server on :3000, Chromium CDP on :9222.
import { chromium } from "playwright-core";
const base = process.env.BASE_URL ?? "http://localhost:3000";
const shots = process.env.SHOTS ?? "/tmp";
const browser = await chromium.connectOverCDP(process.env.CDP ?? "http://localhost:9222");
const step = (m) => console.log("✓", m);

async function as(email) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  JS error:", e.message));
  await page.goto(base + "/login", { waitUntil: "networkidle" });
  await page.getByLabel("Email").fill(email); await page.getByLabel("Password").fill("Demo@12345");
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));
  return { ctx, page };
}
const go = (page, p) => page.goto(base + p, { waitUntil: "networkidle" });

// 1. Student books the sample event
const S = await as("student@demo.local");
await go(S.page, "/events/sample-hyderabad-meetup");
await S.page.getByRole("button", { name: "Book my place" }).click();
await S.page.getByText("You're registered").first().waitFor();
await go(S.page, "/dashboard/individual/events");
const ticket = (await S.page.getByText(/^Ticket [A-Z0-9]+$/).first().innerText()).replace("Ticket ", "");
await S.page.screenshot({ path: `${shots}/j1-ticket.png` });
step(`student booked event, ticket ${ticket}`);

// 2. Admin checks the ticket in
const A = await as("admin@demo.local");
await go(A.page, "/admin/events");
await A.page.getByLabel("Ticket code").fill(ticket);
await A.page.getByRole("button", { name: "Check in" }).click();
await A.page.getByText(/Checked in: Demo Student/).waitFor();
step("admin checked the ticket in");

// 3. Student creates and submits a project
await go(S.page, "/dashboard/individual/projects/new");
await S.page.getByLabel("Project title").fill("Solar cold box for vegetable vendors");
await S.page.getByText("product", { exact: true }).click();
await S.page.locator("#sector").selectOption("Agriculture");
await S.page.locator("#stage").selectOption("prototype");
await S.page.getByLabel(/What problem are you solving/).fill("Street vegetable vendors in Hyderabad lose up to a third of their stock to heat every summer day.");
await S.page.getByLabel(/Your proposed solution/).fill("A low-cost evaporative cold box with a small solar fan that keeps produce 8°C cooler.");
await S.page.getByText(/Let verified investors see a summary/).click();
await S.page.getByRole("button", { name: "Submit for screening" }).click();
await S.page.waitForURL(/projects\/[0-9a-f-]+\?submitted=1/);
const projectId = S.page.url().match(/projects\/([0-9a-f-]+)/)[1];
await S.page.screenshot({ path: `${shots}/j2-submitted.png`, fullPage: true });
step(`student submitted project ${projectId}`);

// 4. Admin marks it eligible and assigns the judge
await go(A.page, `/admin/projects/${projectId}`);
await A.page.getByLabel("New status").selectOption("eligible");
await A.page.getByRole("button", { name: "Update status" }).click();
await A.page.getByText("Status updated").waitFor();
await A.page.getByRole("button", { name: "Assign judge" }).click();
await A.page.getByText("Judge assigned").waitFor();
step("admin marked eligible and assigned the judge");

// 5. Judge declares no conflict, scores, submits
const J = await as("judge@demo.local");
await go(J.page, "/dashboard/judge");
await J.page.getByRole("link", { name: /Solar cold box/ }).click();
await J.page.getByRole("button", { name: "No conflict, start scoring" }).click();
await J.page.getByRole("heading", { name: "Scoring sheet" }).waitFor();
const inputs = J.page.locator('input[type="number"]');
const n = await inputs.count();
for (let i = 0; i < n; i++) await inputs.nth(i).fill(String(6 + (i % 4)));
await J.page.screenshot({ path: `${shots}/j3-judge.png`, fullPage: true });
await J.page.getByRole("button", { name: "Submit review" }).click();
await J.page.getByText("Review submitted").waitFor();
step(`judge scored ${n} criteria and submitted`);

// 6. Admin records decision, releases feedback, recommends the programme
await go(A.page, `/admin/projects/${projectId}`);
await A.page.getByLabel("Decision", { exact: true }).selectOption("shortlisted");
await A.page.getByLabel("Feedback", { exact: true }).fill("Strong, clear problem. Test the box with five vendors and record temperatures before the showcase.");
await A.page.getByText("Release feedback to the participant now").click();
await A.page.getByText("Recommend the Torchbearer Programme").click();
await A.page.getByLabel("Recommendation reason").fill("The entrepreneurship and investor training would help you price and pitch the cold box.");
await A.page.getByRole("button", { name: "Record decision" }).click();
await A.page.getByText("Decision recorded").waitFor();
await A.page.screenshot({ path: `${shots}/j4-admin-project.png`, fullPage: true });
step("admin recorded decision, released feedback, recommended programme");

// 7. Student sees feedback and accepts the recommendation
await go(S.page, `/dashboard/individual/projects/${projectId}`);
await S.page.getByText(/Test the box with five vendors/).waitFor();
await go(S.page, "/dashboard/individual/programme");
await S.page.getByRole("button", { name: "I'm interested" }).click();
await S.page.getByText(/created an application/).waitFor();
step("student read feedback and accepted the recommendation");

// 8. Admin turns payments on (test) and approves the application
await go(A.page, "/admin/programme");
if (await A.page.getByRole("button", { name: "Turn payments on" }).count()) {
  await A.page.getByRole("button", { name: "Turn payments on" }).click();
  await A.page.getByRole("button", { name: "Confirmed, turn on" }).click();
  await A.page.waitForLoadState("networkidle");
}
await A.page.getByRole("button", { name: "Approve" }).first().click();
await A.page.getByText("No applications waiting.").waitFor();
step("admin approved the application");

// 9. Student pays through the local simulator
await go(S.page, "/dashboard/individual/programme");
await S.page.getByText(/I have read the programme terms/).click();
await S.page.getByRole("button", { name: /^Pay / }).click();
await S.page.getByRole("button", { name: "Simulate success" }).click();
await S.page.getByText(/Payment received/).waitFor();
await go(S.page, "/dashboard/individual/programme");
await S.page.getByText("Your milestones").waitFor();
await S.page.screenshot({ path: `${shots}/j5-programme.png`, fullPage: true });
step("student paid (simulator); enrolment active with milestones");

// 10. Investor finds the project and requests an introduction; student accepts
const I = await as("investor@demo.local");
await go(I.page, "/dashboard/investor/discover");
const card = I.page.locator("article", { hasText: "Solar cold box" });
await card.getByRole("button", { name: "Request introduction" }).click();
await card.getByPlaceholder(/Why are you interested/).fill("We back agri-cold-chain ideas and would like to see field results.");
await card.getByRole("button", { name: "Send request" }).click();
await card.getByText(/Request sent/).waitFor();
await I.page.screenshot({ path: `${shots}/j6-investor.png`, fullPage: true });
await go(S.page, `/dashboard/individual/projects/${projectId}`);
await S.page.getByRole("button", { name: "Accept introduction" }).click();
await S.page.getByText(/Accepted/).waitFor();
step("investor requested an introduction; student accepted");

for (const x of [S, A, J, I]) await x.ctx.close();
await browser.close();
console.log("FULL JOURNEY PASSED");
