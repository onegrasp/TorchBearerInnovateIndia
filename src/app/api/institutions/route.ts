import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const state = sp.get("state") || null;
  const type = sp.get("type") || "";
  const q = (sp.get("q") || "").slice(0, 80);
  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("search_institutions", { _state: state, _type: type, _q: q, _limit: 20 });
  if (error) return NextResponse.json({ results: [] }, { status: 500 });
  return NextResponse.json({ results: data ?? [] });
}
