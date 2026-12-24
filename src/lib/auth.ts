import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role =
  | "investor" | "institution" | "individual" | "mentor" | "evaluator" | "super_admin" | "operations_admin"
  | "investor_relations" | "institutional_relations" | "event_manager" | "ygic_manager" | "programme_manager"
  | "finance_manager" | "media_manager" | "support_executive";

export const STAFF_ROLES: Role[] = [
  "super_admin", "operations_admin", "investor_relations", "institutional_relations", "event_manager",
  "ygic_manager", "programme_manager", "finance_manager", "media_manager", "support_executive",
];

export type Viewer = {
  id: string;
  email: string;
  fullName: string;
  audience: "investor" | "institution" | "individual" | "staff";
  roles: Role[];
  permissions: string[];
  isStaff: boolean;
  can: (permission: string) => boolean;
};

/** Current signed-in user with roles and permissions, or null. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return null;
  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id, email, full_name, primary_audience").eq("id", uid).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", uid),
  ]);
  if (!profile) return null;
  const roleList = (roles ?? []).map((r) => r.role as Role);
  const { data: perms } = roleList.length
    ? await supabase.from("role_permissions").select("permission").in("role", roleList)
    : { data: [] as { permission: string }[] };
  const permissions = Array.from(new Set((perms ?? []).map((p) => p.permission)));
  return {
    id: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    audience: profile.primary_audience,
    roles: roleList,
    permissions,
    isStaff: roleList.some((r) => STAFF_ROLES.includes(r)),
    can: (p: string) => permissions.includes("*") || permissions.includes(p),
  };
});

export async function requireViewer(next = "/dashboard") {
  const v = await getViewer();
  if (!v) redirect(`/login?next=${encodeURIComponent(next)}`);
  return v;
}

export async function requireRole(role: Role, next: string) {
  const v = await requireViewer(next);
  if (!v.roles.includes(role)) redirect("/dashboard");
  return v;
}

export async function requireStaff(permission?: string) {
  const v = await requireViewer("/admin");
  if (!v.isStaff || (permission && !v.can(permission))) redirect("/dashboard");
  return v;
}

export function homeFor(v: Pick<Viewer, "roles" | "isStaff">) {
  if (v.isStaff) return "/admin";
  if (v.roles.includes("investor")) return "/dashboard/investor";
  if (v.roles.includes("institution")) return "/dashboard/institution";
  if (v.roles.includes("evaluator")) return "/dashboard/judge";
  return "/dashboard/individual";
}
