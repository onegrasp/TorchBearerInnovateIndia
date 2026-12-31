import { PolicyPage } from "@/components/marketing/policy-page";
export const metadata = { title: "Refund and cancellation policy", alternates: { canonical: "/refund-policy" } };
export default function Page() {
  return <PolicyPage eyebrow="Policies" title="Refund and cancellation policy" sections={[
    { h: "Torchbearer Programme", p: ["The exact refund windows, amounts and conditions for each batch will be confirmed here and shown before payment. Refunds are processed through the original payment method."] },
    { h: "Registration fee", p: ["The registration fee covers the monthly programme you choose. To ask about moving to another month or a refund, contact us before the event date. Each request is reviewed by finance staff."] },
    { h: "How to ask for a refund", p: ["Raise a request from your dashboard's Support page or contact us. Finance staff review each request and you are notified of the decision."] },
  ]} />;
}
