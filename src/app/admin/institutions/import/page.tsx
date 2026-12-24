import { PageTitle } from "@/components/dashboard/shell";
import { Card, CardBody } from "@/components/ui/card";
import { ImportForm } from "@/components/admin/import-form";
import { requireStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";

export default async function ImportPage() {
  await requireStaff("institutions.manage");
  const { data: batches } = await (await createClient()).from("institution_import_batches").select("*").order("created_at", { ascending: false }).limit(10);
  return (
    <>
      <PageTitle title="Bulk import institutions" description="Upload a CSV, preview validation and duplicates, then import. Imported institutions are listed in the directory but not approved." />
      <Card className="mb-6"><CardBody className="text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">CSV template</p>
        <pre className="mt-2 overflow-x-auto rounded-md bg-background p-3 font-mono text-xs">name,state,type,district,website{"\n"}Government High School Kadapa,Andhra Pradesh,government_school,Kadapa,{"\n"}ABC Engineering College,Telangana,engineering_college,Rangareddy,https://abc.edu.in</pre>
        <p className="mt-2">Types: government_school, private_school, government_college, private_college, university, engineering_college, polytechnic, iti, research_institution.</p>
      </CardBody></Card>
      <ImportForm />
      {!!batches?.length && (
        <Card className="mt-6"><ul className="divide-y divide-border">{batches.map((b) => (
          <li key={b.id} className="px-5 py-3 text-sm"><span className="font-semibold">{b.file_name}</span> · {formatDateTime(b.created_at)} · {b.inserted_rows} imported, {b.duplicate_rows} duplicates, {b.error_rows} errors</li>
        ))}</ul></Card>
      )}
    </>
  );
}
