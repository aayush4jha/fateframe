import { NextRequest, NextResponse } from "next/server";
import { allow } from "@/lib/rate-limit";
import { getIpHash } from "@/lib/geo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Constant-time string compare so we don't leak info via timing.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function POST(req: NextRequest) {
  const ip = getIpHash(req);
  // 10 attempts per minute per IP. Burst protection against brute force.
  if (!allow(`admin-auth:${ip}`, 10)) {
    return NextResponse.json({ ok: false, error: "rate-limited" }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) {
    return NextResponse.json({ ok: false, error: "admin-not-configured" }, { status: 503 });
  }
  const provided = typeof body?.password === "string" ? body.password : "";
  if (!provided || !safeEqual(provided, pw)) {
    // Fixed delay slows scripted guessing beyond the per-IP cap.
    await new Promise((r) => setTimeout(r, 500));
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set("ff_admin", pw, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("ff_admin");
  return res;
}
