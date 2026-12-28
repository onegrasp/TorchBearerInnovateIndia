import { PageHero, Section } from "@/components/marketing/blocks";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  return (
    <>
      <PageHero crumbs="Contact" eyebrow="Contact" title="Talk to the OneGrasp team" intro="Investor and institution enquiries, event questions, programme questions or support." />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4 text-muted-foreground">
            <p><span className="font-semibold text-primary">Email:</span> [Official email]</p>
            <p><span className="font-semibold text-primary">Phone:</span> [Phone]</p>
            <p><span className="font-semibold text-primary">Office:</span> OneGrasp, Hyderabad, India</p>
            <p className="text-sm">We reply within two working days.</p>
          </div>
          <ContactForm defaultTopic={topic} />
        </div>
      </Section>
    </>
  );
}
