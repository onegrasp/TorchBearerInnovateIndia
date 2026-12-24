import { notFound, redirect } from "next/navigation";
import { PageTitle } from "@/components/dashboard/shell";
import { ProjectForm } from "@/components/dashboard/project-form";
import { Notice } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateProject } from "@/server/actions/projects";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer();
  const supabase = await createClient();
  const { data: p } = await supabase.from("innovation_projects").select("*, project_team_members(name, role)").eq("id", id).eq("owner_id", viewer.id).maybeSingle();
  if (!p) notFound();
  if (!["draft", "needs_clarification"].includes(p.status)) redirect(`/dashboard/individual/projects/${id}`);
  const [{ data: profile }, { data: events }] = await Promise.all([
    supabase.from("individual_profiles").select("is_minor, guardian_consent_status, institution_id").eq("user_id", viewer.id).maybeSingle(),
    supabase.from("events").select("id, name").eq("status", "registration_open"),
  ]);
  const team = (p.project_team_members ?? []).map((m: { name: string; role: string | null }) => (m.role ? `${m.name} - ${m.role}` : m.name)).join("\n");
  return (
    <>
      <PageTitle title={`Edit “${p.title}”`} />
      {p.status === "needs_clarification" && <div className="mb-6"><Notice tone="warning" title="The YGIC team asked">{p.clarification_request}</Notice></div>}
      <ProjectForm action={updateProject.bind(null, id)} project={{ ...p, team_members: team }} events={events ?? []} hasInstitution={!!profile?.institution_id}
        canSubmit={!(profile?.is_minor && profile.guardian_consent_status !== "granted")} />
    </>
  );
}
