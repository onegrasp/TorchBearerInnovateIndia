import { Users } from "lucide-react";
import { PageTitle } from "@/components/dashboard/shell";
import { Card, EmptyState, Notice } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { requireRole } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";
import { createClient } from "@/lib/supabase/server";
import { INDIVIDUAL_CATEGORIES, labelOf } from "@/lib/content";
import { formatDate } from "@/lib/utils";

type S = { user_id: string; full_name: string; category: string; subcategory: string | null; course_or_designation: string | null; is_minor: boolean; guardian_consent_status: string; has_idea: string; joined_at: string };

export default async function StudentsPage() {
  const v = await requireRole("institution", "/dashboard/institution/students");
  const mine = await getMyInstitution(v.id);
  if (mine?.institution.onboarding_status !== "approved") return <Notice tone="info">The student directory opens once your institution is approved.</Notice>;
  const { data } = await (await createClient()).rpc("institution_students", { _institution_id: mine.institution.id });
  const rows = (data ?? []) as S[];
  return (
    <>
      <PageTitle title="Student directory" description="Students linked to your institution who agreed to share their participation. Contact details are never shown." />
      {rows.length ? (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">Students</caption>
            <thead className="border-b border-border text-left text-xs uppercase tracking-wider text-subtle-foreground"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Class or course</th><th className="px-5 py-3">Has an idea</th><th className="px-5 py-3">Guardian consent</th><th className="px-5 py-3">Joined</th></tr></thead>
            <tbody className="divide-y divide-border">{rows.map((s) => (
              <tr key={s.user_id}><td className="px-5 py-3 font-semibold">{s.full_name}</td><td className="px-5 py-3">{labelOf(INDIVIDUAL_CATEGORIES, s.category)}</td><td className="px-5 py-3">{s.subcategory ?? s.course_or_designation ?? "—"}</td><td className="px-5 py-3 capitalize">{s.has_idea}</td><td className="px-5 py-3">{s.is_minor ? <StatusBadge status={s.guardian_consent_status} /> : "Not needed"}</td><td className="px-5 py-3">{formatDate(s.joined_at)}</td></tr>
            ))}</tbody>
          </table>
        </Card>
      ) : <EmptyState icon={<Users className="size-5" />} title="No students yet" body="Share your invite link or QR code. Students who register with it appear here if they agree to share." />}
    </>
  );
}
