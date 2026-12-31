import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { allow } from "@/lib/rate-limit";
import { getCountry, getIpHash } from "@/lib/geo";
import { UAParser } from "ua-parser-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.anon_id || !body?.event_type) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const ipHash = getIpHash(req);
  if (!allow(`visit:${ipHash}`, 240)) {
    return NextResponse.json({ ok: false, rl: true }, { status: 429 });
  }

  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ ok: true, store: "noop" });

  const ua = req.headers.get("user-agent") || "";
  const parsed = new UAParser(ua).getResult();
  const country = getCountry(req);
  const device = parsed.device.type || "desktop";
  const browser = parsed.browser.name || "unknown";
  const os = parsed.os.name || "unknown";

  await sb.from("anonymous_sessions").upsert(
    {
      anon_id: body.anon_id,
      last_seen_at: new Date().toISOString(),
      country,
      device,
      browser,
      os,
      user_agent: ua.slice(0, 500),
    },
    { onConflict: "anon_id" }
  );
  await sb.from("visitor_events").insert({
    anon_id: body.anon_id,
    event_type: body.event_type,
    metadata: body.metadata || {},
  });
  return NextResponse.json({ ok: true });
}
