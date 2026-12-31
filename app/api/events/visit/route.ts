import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { allow } from "@/lib/rate-limit";
import { getCountryAsync, getCountryFromHeaders, getIpHash } from "@/lib/geo";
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

  // Always log the event — cheap and lets us reconstruct timelines.
  await sb.from("visitor_events").insert({
    anon_id: body.anon_id,
    event_type: body.event_type,
    metadata: body.metadata || {},
  });

  // Check whether we already have this session so we know whether this is a
  // first visit (needs geolocation + UA parse) or a returning one (just bump
  // last_seen_at). Returning sessions skip the geolocation lookup entirely.
  const { data: existing } = await sb
    .from("anonymous_sessions")
    .select("anon_id, country")
    .eq("anon_id", body.anon_id)
    .maybeSingle();

  if (!existing) {
    const ua = req.headers.get("user-agent") || "";
    const parsed = new UAParser(ua).getResult();
    const device = parsed.device.type || "desktop";
    const browser = parsed.browser.name || "unknown";
    const os = parsed.os.name || "unknown";

    // Prefer edge-provided headers (Vercel/CF — free, instant). Fall back to
    // ipapi.co for self-hosted or non-edge deploys.
    const headerCountry = getCountryFromHeaders(req);
    const country = headerCountry ?? (await getCountryAsync(req));

    await sb.from("anonymous_sessions").insert({
      anon_id: body.anon_id,
      country,
      device,
      browser,
      os,
      user_agent: ua.slice(0, 500),
    });
  } else {
    // Returning — bump last_seen; backfill country if we never resolved it.
    const patch: Record<string, unknown> = { last_seen_at: new Date().toISOString() };
    if (!existing.country || existing.country === "Unknown") {
      const headerCountry = getCountryFromHeaders(req);
      if (headerCountry) patch.country = headerCountry;
    }
    await sb.from("anonymous_sessions").update(patch).eq("anon_id", body.anon_id);
  }

  return NextResponse.json({ ok: true });
}
