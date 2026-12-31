import { cookies } from "next/headers";

export function isAdmin(): boolean {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const cookie = cookies().get("ff_admin")?.value;
  return !!cookie && cookie === pw;
}
