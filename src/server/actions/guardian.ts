"use server";

import { createPublicClient } from "@/lib/supabase/public";

export async function respondGuardianConsent(token: string, grant: boolean, media: boolean) {
  if (!/^[a-f0-9]{48}$/.test(token)) return "invalid";
  const { data, error } = await createPublicClient().rpc("guardian_consent_respond", { _token: token, _grant: grant, _media: media });
  if (error) return "invalid";
  return data as string;
}
