import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { allow } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/geo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body?.anon_id || !body?.archetype_id || !body?.format || !body?.status) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!allow(`export:${getIpHash(req)}`, 120)) {
    return NextResponse.json({ ok: false, rl: true }, { status: 429 });
  }
  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ ok: true, store: "noop" });
  await sb.from("export_events").insert({
    anon_id: body.anon_id,
    archetype_id: body.archetype_id,
    with_face: !!body.with_face,
    format: body.format,
    status: body.status,
  });
  return NextResponse.json({ ok: true });
}
