import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const sb = getSupabaseAdmin();
  if (!sb) {
    return NextResponse.json({
      visitors: 0,
      predictions: 0,
      exports: 0,
      shares: 0,
      live: 0,
      mock: true,
    });
  }

  const [visitors, predictions, exports, shares, live] = await Promise.all([
    sb.from("anonymous_sessions").select("*", { count: "exact", head: true }),
    sb.from("prediction_events").select("*", { count: "exact", head: true }),
    sb
      .from("export_events")
      .select("*", { count: "exact", head: true })
      .eq("status", "success"),
    sb.from("share_events").select("*", { count: "exact", head: true }),
    sb
      .from("anonymous_sessions")
      .select("*", { count: "exact", head: true })
      .gte("last_seen_at", new Date(Date.now() - 5 * 60_000).toISOString()),
  ]);

  return NextResponse.json({
    visitors: visitors.count ?? 0,
    predictions: predictions.count ?? 0,
    exports: exports.count ?? 0,
    shares: shares.count ?? 0,
    live: live.count ?? 0,
  });
}
