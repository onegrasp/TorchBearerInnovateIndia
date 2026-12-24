import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

export async function GET() {
  const { error } = await createPublicClient().from("site_settings").select("key").limit(1);
  return NextResponse.json({ status: error ? "degraded" : "ok", database: error ? "unreachable" : "ok", time: new Date().toISOString() }, { status: error ? 503 : 200 });
}
