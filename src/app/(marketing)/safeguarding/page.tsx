import { PolicyPage } from "@/components/marketing/policy-page";
export const metadata = { title: "Child safeguarding and consent", alternates: { canonical: "/safeguarding" } };
export default function Page() {
  return <PolicyPage eyebrow="Policies" title="Child safeguarding and consent" sections={[
    { h: "Parent or guardian consent", p: ["Participants under 18 need consent from a parent or guardian before they can register for events or submit to YGIC. The guardian receives a link and can agree or decline."] },
    { h: "Restricted visibility", p: ["Minors' contact details are never shown publicly or to investors. Institutions see only limited participation details."] },
    { h: "Photos and video", p: ["Photo and video consent is asked separately from account consent, and can be withdrawn for future publication."] },
    { h: "At events", p: ["Staff and volunteers follow safeguarding procedures, and concerns can be reported to the OneGrasp safeguarding contact."] },
  ]} />;
}
