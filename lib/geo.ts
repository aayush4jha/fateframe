import { NextRequest } from "next/server";

// Vercel attaches geo headers in production; we fall back to a free IP
// geolocation service when they are absent (self-hosted, dev-against-tunnel,
// etc.). On real localhost there is no routable IP, so country stays Unknown.
export function getCountryFromHeaders(req: NextRequest): string | null {
  const c =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-country");
  if (!c) return null;
  const trimmed = c.trim().slice(0, 8);
  return trimmed && trimmed !== "XX" ? trimmed : null;
}

export function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    ""
  );
}

export function isPrivateIp(ip: string): boolean {
  if (!ip) return true;
  if (ip === "127.0.0.1" || ip === "::1" || ip.startsWith("::ffff:127.")) return true;
  if (ip.startsWith("10.") || ip.startsWith("192.168.")) return true;
  if (/^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(ip)) return true;
  if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // IPv6 ULA
  return false;
}

// In-process cache so we don't pay for the same IP twice.
const cache = new Map<string, { country: string; at: number }>();
const TTL = 6 * 3600_000; // 6h

export async function getCountryAsync(req: NextRequest): Promise<string> {
  const fromHeader = getCountryFromHeaders(req);
  if (fromHeader) return fromHeader;

  const ip = getClientIp(req);
  if (!ip || isPrivateIp(ip)) return "Unknown";

  const cached = cache.get(ip);
  if (cached && Date.now() - cached.at < TTL) return cached.country;

  try {
    // ipapi.co — free, 1000 req/day, no key, supports https. For scale beyond
    // the free tier, swap to ipinfo.io or ipwho.is with a token in env.
    const r = await fetch(`https://ipapi.co/${ip}/country/`, {
      signal: AbortSignal.timeout(2000),
      headers: { Accept: "text/plain" },
    });
    if (!r.ok) return "Unknown";
    const text = (await r.text()).trim().slice(0, 8);
    const country = text && /^[A-Z]{2,8}$/i.test(text) ? text.toUpperCase() : "Unknown";
    cache.set(ip, { country, at: Date.now() });
    return country;
  } catch {
    return "Unknown";
  }
}

export function getIpHash(req: NextRequest): string {
  const ip = getClientIp(req) || "0.0.0.0";
  let h = 2166136261;
  for (let i = 0; i < ip.length; i++) {
    h ^= ip.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h.toString(16);
}
