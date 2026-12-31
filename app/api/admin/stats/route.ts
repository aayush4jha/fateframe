import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdmin()) return NextResponse.json({ ok: false }, { status: 401 });
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ ok: false, error: "no-supabase" }, { status: 503 });

  const now = Date.now();
  const since24h = new Date(now - 24 * 3600_000).toISOString();
  const since1h = new Date(now - 3600_000).toISOString();
  const since5m = new Date(now - 5 * 60_000).toISOString();

  const [
    totalVisitors,
    totalPreds,
    totalExports,
    totalShares,
    visitors24,
    preds24,
    exports24,
    live,
    predsByArch,
    exportsByFlag,
    byCountry,
    byDevice,
    cameraAllowed,
    cameraDenied,
    hourlyVisits,
  ] = await Promise.all([
    sb.from("anonymous_sessions").select("*", { count: "exact", head: true }),
    sb.from("prediction_events").select("*", { count: "exact", head: true }),
    sb.from("export_events").select("*", { count: "exact", head: true }).eq("status", "success"),
    sb.from("share_events").select("*", { count: "exact", head: true }),
    sb.from("anonymous_sessions").select("*", { count: "exact", head: true }).gte("first_seen_at", since24h),
    sb.from("prediction_events").select("*", { count: "exact", head: true }).gte("created_at", since24h),
    sb.from("export_events").select("*", { count: "exact", head: true }).eq("status", "success").gte("created_at", since24h),
    sb.from("anonymous_sessions").select("*", { count: "exact", head: true }).gte("last_seen_at", since5m),
    sb.from("prediction_events").select("archetype_id").gte("created_at", since24h),
    sb.from("export_events").select("with_face,format,status").eq("status", "success"),
    sb.from("anonymous_sessions").select("country"),
    sb.from("anonymous_sessions").select("device"),
    sb.from("visitor_events").select("*", { count: "exact", head: true }).eq("event_type", "camera_allowed"),
    sb.from("visitor_events").select("*", { count: "exact", head: true }).eq("event_type", "camera_denied"),
    sb.from("visitor_events").select("created_at").eq("event_type", "landing_view").gte("created_at", new Date(now - 24 * 3600_000).toISOString()).limit(100000),
  ]);

  const predsByArchetype: Record<string, number> = {};
  (predsByArch.data || []).forEach((r: { archetype_id: string }) => {
    predsByArchetype[r.archetype_id] = (predsByArchetype[r.archetype_id] || 0) + 1;
  });

  const exportFlags = { withFace: 0, withoutFace: 0, story: 0, square: 0 };
  (exportsByFlag.data || []).forEach((r: { with_face: boolean; format: string }) => {
    if (r.with_face) exportFlags.withFace++;
    else exportFlags.withoutFace++;
    if (r.format === "story") exportFlags.story++;
    else if (r.format === "square") exportFlags.square++;
  });

  const countries: Record<string, number> = {};
  (byCountry.data || []).forEach((r: { country: string | null }) => {
    const c = r.country || "Unknown";
    countries[c] = (countries[c] || 0) + 1;
  });

  const devices: Record<string, number> = {};
  (byDevice.data || []).forEach((r: { device: string | null }) => {
    const d = r.device || "desktop";
    devices[d] = (devices[d] || 0) + 1;
  });

  const hourly: Record<string, number> = {};
  (hourlyVisits.data || []).forEach((r: { created_at: string }) => {
    const h = new Date(r.created_at);
    h.setMinutes(0, 0, 0);
    const key = h.toISOString();
    hourly[key] = (hourly[key] || 0) + 1;
  });

  return NextResponse.json({
    overview: {
      totalVisitors: totalVisitors.count ?? 0,
      totalPredictions: totalPreds.count ?? 0,
      totalExports: totalExports.count ?? 0,
      totalShares: totalShares.count ?? 0,
      visitors24h: visitors24.count ?? 0,
      predictions24h: preds24.count ?? 0,
      exports24h: exports24.count ?? 0,
      liveNow: live.count ?? 0,
      cameraAllowed: cameraAllowed.count ?? 0,
      cameraDenied: cameraDenied.count ?? 0,
    },
    predsByArchetype,
    exportFlags,
    countries,
    devices,
    hourly,
  });
}
