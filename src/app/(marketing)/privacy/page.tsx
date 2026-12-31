import { PolicyPage } from "@/components/marketing/policy-page";
export const metadata = { title: "Privacy notice", alternates: { canonical: "/privacy" } };
export default function Page() {
  return <PolicyPage eyebrow="Policies" title="Privacy notice" sections={[
    { h: "What we collect", p: ["Account details (name, email, mobile), your role-specific profile, the projects you submit, event registrations, programme records and payment records. We collect more details only when a feature needs them."] },
    { h: "Why we use it", p: ["To run your account and dashboard, run events and evaluation, deliver the Torchbearer Programme, process payments, issue certificates and, where you agree, connect you with institutions and investors."] },
    { h: "Who can see it", p: ["Your institution sees limited participation details only if you agree. Verified investors see a project summary only if you opt in, and team details only after you accept an introduction. Staff access is limited by role and logged."] },
    { h: "Children", p: ["For participants under 18 we never show contact details publicly, never show their projects to investors, and keep photo and video consent separate from account consent."] },
    { h: "Your choices", p: ["You can update your profile, withdraw sharing consents, and ask for a copy or deletion of your data by contacting us."] },
    { h: "Security and retention", p: ["Data is stored with access controls on every table, private file storage and encrypted backups. We keep data only as long as needed for the purposes above and legal obligations."] },
  ]} />;
}
