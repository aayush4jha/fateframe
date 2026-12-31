import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TABLES = new Set([
  "anonymous_sessions",
  "visitor_events",
  "prediction_events",
  "export_events",
  "share_events",
]);

export async function GET(req: NextRequest) {
  if (!isAdmin()) return NextResponse.json({ ok: false }, { status: 401 });
  const table = new URL(req.url).searchParams.get("table") || "";
  if (!TABLES.has(table)) return NextResponse.json({ ok: false }, { status: 400 });

  const sb = getSupabaseAdmin();
  if (!sb) return NextResponse.json({ ok: false }, { status: 503 });

  const { data, error } = await sb.from(table).select("*").limit(50000);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  const rows = data || [];
  if (rows.length === 0) {
    return new NextResponse("", {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="${table}.csv"`,
      },
    });
  }
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => esc((r as Record<string, unknown>)[h])).join(",")),
  ].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="${table}.csv"`,
    },
  });
}
