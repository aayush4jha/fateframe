// Canonical absolute site URL — used for OG/Twitter metadata, sitemap and
// JSON-LD. Priority:
//   1. NEXT_PUBLIC_SITE_URL (explicit, e.g. a custom domain)
//   2. VERCEL_PROJECT_PRODUCTION_URL (Vercel sets this at build time for the
//      production deployment, regardless of the current branch)
//   3. VERCEL_URL (the current deployment's URL — preview or production)
//   4. localhost fallback for dev
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return trim(process.env.NEXT_PUBLIC_SITE_URL);
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (prod) return `https://${prod}`;
  return "https://fateframe.vercel.app";
}

function trim(u: string): string {
  return u.replace(/\/$/, "");
}
