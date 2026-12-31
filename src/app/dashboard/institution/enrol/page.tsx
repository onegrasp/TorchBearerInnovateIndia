import Link from "next/link";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EnrolForm } from "@/components/dashboard/enrol-form";
import { requireRole } from "@/lib/auth";

export default async function EnrolPage() {
  await requireRole("institution", "/dashboard/institution/enrol");
  return (
    <>
      <PageTitle title="Enrol students" description="Each student gets their own login and member ID pass. There is no extra charge." />
      <Card><CardHeader title="Add your students" description="Paste from a spreadsheet saved as CSV, up to 100 at a time." /><CardBody><EnrolForm /></CardBody></Card>
      <p className="mt-4 text-sm text-muted-foreground">See who is enrolled in the <Link href="/dashboard/institution/students" className="font-semibold underline">student directory</Link>.</p>
    </>
  );
}
