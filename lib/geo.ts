import { NextRequest } from "next/server";

// Vercel attaches geo headers; we fall back gracefully.
export function getCountry(req: NextRequest): string {
  const c =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-country") ||
    "Unknown";
  return c.slice(0, 8);
}

export function getIpHash(req: NextRequest): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "0.0.0.0";
  // One-way hash so we don't persist raw IPs.
  let h = 2166136261;
  for (let i = 0; i < ip.length; i++) {
    h ^= ip.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h.toString(16);
}
