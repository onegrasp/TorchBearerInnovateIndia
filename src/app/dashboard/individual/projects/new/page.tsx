import { PageTitle } from "@/components/dashboard/shell";
import { ProjectForm } from "@/components/dashboard/project-form";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createProject } from "@/server/actions/projects";

export default async function NewProjectPage() {
  const viewer = await requireViewer();
  const supabase = await createClient();
  const [{ data: profile }, { data: events }] = await Promise.all([
    supabase.from("individual_profiles").select("is_minor, guardian_consent_status, institution_id").eq("user_id", viewer.id).maybeSingle(),
    supabase.from("events").select("id, name").eq("status", "registration_open").order("starts_at"),
  ]);
  const canSubmit = !(profile?.is_minor && profile.guardian_consent_status !== "granted");
  return (
    <>
      <PageTitle title="Create a project" description="Ten minutes is enough for a good first draft. Nothing is shared until you submit." />
      <ProjectForm action={createProject} events={events ?? []} canSubmit={canSubmit} hasInstitution={!!profile?.institution_id} />
    </>
  );
}
