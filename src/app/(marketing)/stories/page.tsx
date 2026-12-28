import { photo } from "@/lib/media";
import { PageHero, Section } from "@/components/marketing/blocks";
import { EmptyState } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export const metadata = { title: "Stories", alternates: { canonical: "/stories" } };

export default function StoriesPage() {
  return (
    <>
      <PageHero crumbs="Stories" photo={photo("ygic-688")} eyebrow="Stories" title="Verified participant stories" intro="Every story here is real, verified and published with the participant's consent." />
      <Section><EmptyState icon={<BookOpen className="size-5" />} title="The first stories are on their way" body="We publish stories only after checking them and getting consent. None are published yet." /></Section>
    </>
  );
}
