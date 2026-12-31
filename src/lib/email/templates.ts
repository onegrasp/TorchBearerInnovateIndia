import { SITE } from "@/lib/site";
import { formatDateTime, formatINR } from "@/lib/utils";

type Data = Record<string, unknown>;
export type Email = { subject: string; text: string; html: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const str = (d: Data, k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");

function build(subject: string, lines: string[], action?: { label: string; url: string }): Email {
  const sign = [`${SITE.name}`, `An initiative of ${SITE.org}`, `${SITE.email} · ${SITE.phone}`];
  const text = [...lines, ...(action ? [`${action.label}: ${action.url}`] : []), "", ...sign].join("\n\n");
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#08132a;line-height:1.55">${lines.map((l) => `<p>${esc(l)}</p>`).join("")}${action ? `<p><a href="${esc(action.url)}" style="display:inline-block;background:#08132a;color:#fff;padding:12px 18px;border-radius:6px;text-decoration:none">${esc(action.label)}</a></p><p style="font-size:12px;color:#555">${esc(action.url)}</p>` : ""}<p style="font-size:12px;color:#555;border-top:1px solid #ddd;padding-top:12px">${sign.map(esc).join("<br>")}</p></div>`;
  return { subject, text, html };
}

/** Turns a queued message into an email. Returns null for a template we don't know. */
export function renderEmail(template: string, data: Data, appUrl: string): Email | null {
  const hello = `Hello ${str(data, "name") || "there"},`;
  switch (template) {
    case "welcome_individual":
    case "welcome_institution":
    case "welcome_investor":
      return build(`Welcome to ${SITE.name}`, [hello, "Your account is created.", "To activate it, log in and pay the registration fee. Your member ID pass and event ticket are issued as soon as the payment is confirmed."],
        { label: "Log in and pay", url: `${appUrl}/dashboard` });
    case "payment_receipt": {
      const event = str(data, "event_name");
      return build("Payment received: your member ID pass", [hello,
        `We received your payment of ${formatINR(Number(data.amount_paise ?? 0))}.`,
        `Your member ID: ${str(data, "pass_number")}`,
        ...(event ? [`Booked: ${event}, ${formatDateTime(str(data, "event_starts_at"))}, ${str(data, "venue") || "venue to be announced"}. Ticket ${str(data, "ticket_code")}.`] : []),
        "Show the QR code from your ID pass at the entrance."], { label: "Open my ID pass", url: `${appUrl}/dashboard/pass` });
    }
    case "student_invite":
      return build(`${str(data, "institution")} enrolled you in ${SITE.name}`, [hello,
        `${str(data, "institution")} created an account for you. Your member ID is ${str(data, "pass_number")}.`,
        "Choose your password using this email address, then log in."], { label: "Set my password", url: `${appUrl}/forgot-password` });
    case "support_ticket":
      return build(`Website enquiry: ${str(data, "subject")}`, [`From: ${str(data, "name")} (${str(data, "email")})`, `Topic: ${str(data, "topic")}`, str(data, "body")]);
    default:
      return null;
  }
}
