import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { acceptTerms } from "@/server/actions/enrolment";

/** Students enrolled by their institution accept the terms themselves on first login. */
export function AcceptTerms() {
  return (
    <Card className="max-w-2xl">
      <CardHeader title="Before you start" />
      <CardBody>
        <form action={acceptTerms} className="space-y-4">
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" name="accept" required className="mt-0.5 size-4 accent-[#08132a]" />
            <span>I accept the <Link href="/terms" target="_blank" className="font-semibold underline">terms</Link> and <Link href="/privacy" target="_blank" className="font-semibold underline">privacy notice</Link>.</span>
          </label>
          <Button type="submit">Continue</Button>
        </form>
      </CardBody>
    </Card>
  );
}
