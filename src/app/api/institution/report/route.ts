import { NextResponse, type NextRequest } from "next/server";
import { getViewer } from "@/lib/auth";
import { getMyInstitution } from "@/lib/data/institution";
import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";

export async function GET(req: NextRequest) {
  const v = await getViewer();
  if (!v?.roles.includes("institution")) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const mine = await getMyInstitution(v.id);
  if (mine?.institution.onboarding_status !== "approved") return NextResponse.json({ error: "not approved" }, { status: 403 });
  const supabase = await createClient();
  const type = req.nextUrl.searchParams.get("type");
  let csv = "";
  if (type === "projects") {
    const { data } = await supabase.from("innovation_projects").select("title, sector, stage, offering_type, team_type, status, submitted_at").eq("institution_id", mine.institution.id).neq("status", "draft");
    csv = toCsv(data ?? []);
  } else {
    const { data } = await supabase.rpc("institution_students", { _institution_id: mine.institution.id });
    csv = toCsv(((data ?? []) as Record<string, unknown>[]).map(({ user_id: _u, ...r }) => r));
  }
  return new NextResponse(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="${type ?? "students"}-report.csv"` } });
}
