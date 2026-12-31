import { PolicyPage } from "@/components/marketing/policy-page";
export const metadata = { title: "Terms", alternates: { canonical: "/terms" } };
export default function Page() {
  return <PolicyPage eyebrow="Policies" title="Terms of use" sections={[
    { h: "Using the platform", p: ["Give accurate information, keep your password private, and use the platform only for genuine participation in Torchbearer Innovate India."] },
    { h: "Your ideas", p: ["You keep ownership of your ideas and materials. You give OneGrasp permission to use them only to run screening, evaluation, events and the connections you agree to."] },
    { h: "No guarantees", p: ["Investment, scholarships, partnerships, awards, prototype support, publication and conference acceptance depend on evaluation, eligibility, partner decisions and due diligence. None is guaranteed."] },
    { h: "Investors", p: ["Investors must keep project information confidential and may not contact innovators outside the introduction process. An expression of interest is not a commitment."] },
    { h: "Payments", p: ["The registration fee is shown before you pay, including GST, and covers the monthly programme you choose. Accounts and passes activate only after the payment is confirmed. Programme fees are shown separately."] },
  ]} />;
}
