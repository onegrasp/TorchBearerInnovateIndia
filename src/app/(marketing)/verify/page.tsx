import { BadgeCheck, XCircle } from "lucide-react";
import { PageHero, Section } from "@/components/marketing/blocks";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { createPublicClient } from "@/lib/supabase/public";
import { formatDate, humanize } from "@/lib/utils";

export const metadata = { title: "Verify a certificate", alternates: { canonical: "/verify" } };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code } = await searchParams;
  const result = code ? (await createPublicClient().rpc("verify_certificate", { _code: code })).data?.[0] : null;
  return (
    <>
      <PageHero eyebrow="Certificates" title="Verify a certificate" intro="Enter the certificate ID printed on the certificate, for example TII-1A2B3C4D5E." />
      <Section>
        <div className="mx-auto max-w-xl space-y-6">
          <form className="flex gap-2" action="/verify">
            <label htmlFor="code" className="sr-only">Certificate ID</label>
            <Input id="code" name="code" defaultValue={code} placeholder="TII-..." className="uppercase" />
            <Button type="submit">Verify</Button>
          </form>
          {code && (result ? (
            <Card><CardBody className="space-y-2">
              <p className={`flex items-center gap-2 font-semibold ${result.status === "valid" ? "text-success" : "text-danger"}`}>{result.status === "valid" ? <BadgeCheck className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />}{result.status === "valid" ? "Valid certificate" : `This certificate is ${result.status}`}</p>
              <p><span className="font-semibold">Issued to:</span> {result.recipient}</p>
              <p><span className="font-semibold">For:</span> {result.title} ({humanize(result.certificate_type)})</p>
              <p><span className="font-semibold">Issued by:</span> {result.issuer} on {formatDate(result.issued_at)}</p>
            </CardBody></Card>
          ) : <p className="flex items-center gap-2 font-semibold text-danger"><XCircle className="size-5" aria-hidden /> No certificate matches that ID.</p>)}
        </div>
      </Section>
    </>
  );
}
