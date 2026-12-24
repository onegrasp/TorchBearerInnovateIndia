import { Download } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody, Notice } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";

export default async function ReportsPage() {
  const v = await requireRole("institution", "/dashboard/institution/reports");
  const mine = await getMyInstitution(v.id);
  if (mine?.institution.onboarding_status !== "approved") return <Notice tone="info">Reports are available once your institution is approved.</Notice>;
  return (
    <>
      <PageTitle title="Reports" description="Download your institution's participation data as a spreadsheet (CSV)." />
      <div className="grid gap-4 md:grid-cols-2">
        {[["students", "Student participation", "Students sharing with you, by category and class."], ["projects", "Innovation submissions", "Every shared submission with sector, stage and status."]].map(([k, t, d]) => (
          <Card key={k}><CardBody className="flex items-start justify-between gap-4">
            <div><p className="font-semibold text-primary">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
            <a href={`/api/institution/report?type=${k}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border-strong px-3 py-2 text-sm font-semibold hover:border-primary"><Download className="size-4" aria-hidden /> CSV</a>
          </CardBody></Card>
        ))}
      </div>
    </>
  );
}
