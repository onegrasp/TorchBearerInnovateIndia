import { PolicyPage } from "@/components/marketing/policy-page";
export const metadata = { title: "Child safeguarding and consent", alternates: { canonical: "/safeguarding" } };
export default function Page() {
  return <PolicyPage eyebrow="Policies" title="Child safeguarding and consent" sections={[
    { h: "Restricted visibility", p: ["Minors' contact details are never shown publicly or to investors. Institutions see only limited participation details."] },
    { h: "Photos and video", p: ["Photo and video consent is asked separately from account consent, and can be withdrawn for future publication."] },
    { h: "At events", p: ["Staff and volunteers follow safeguarding procedures, and concerns can be reported to the OneGrasp safeguarding contact."] },
  ]} />;
}
