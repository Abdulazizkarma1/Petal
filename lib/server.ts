import { createClient, type Session } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
export function client(token?: string) {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      global: { headers: token ? { Authorization: "Bearer " + token } : {} },
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );
}
export const digest = (v: string) =>
  createHash("sha256").update(v).digest("hex");
export const alias = (login: string) =>
  digest(login.trim().toLowerCase()).slice(0, 60) + "@petal.invalid";
export const options = {
  httpOnly: true,
  secure: !!process.env.VERCEL || process.env.APP_URL?.startsWith("https://"),
  sameSite: "lax" as const,
  path: "/",
};
export async function saveSession(s: Session, login: string) {
  const jar = await cookies();
  jar.set("petal-access", s.access_token, { ...options, maxAge: s.expires_in });
  jar.set("petal-session", s.refresh_token, {
    ...options,
    maxAge: 60 * 60 * 24 * 14,
  });
  jar.set("petal-login", encodeURIComponent(login), {
    ...options,
    maxAge: 60 * 60 * 24 * 14,
  });
}
export async function clearSession() {
  const jar = await cookies();
  for (const key of [
    "petal-access",
    "petal-session",
    "petal-login",
    "petal-proof",
    "petal-recovery",
  ])
    jar.delete(key);
}
export async function current() {
  const jar = await cookies();
  const token = jar.get("petal-access")?.value;
  const refresh = jar.get("petal-session")?.value;
  if (!refresh) return null;
  const login = decodeURIComponent(jar.get("petal-login")?.value || "");
  if (token) {
    const { data, error } = await client().auth.getUser(token);
    if (data.user) return { db: client(token), user: data.user, token, login };
    if (error && (!error.status || error.status >= 500)) throw error;
  }
  const { data, error } = await client().auth.refreshSession({
    refresh_token: refresh,
  });
  if (error && (!error.status || error.status >= 500)) throw error;
  if (!data.session || !data.user) {
    await clearSession();
    return null;
  }
  await saveSession(data.session, login);
  return {
    db: client(data.session.access_token),
    user: data.user,
    token: data.session.access_token,
    login,
  };
}
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    !URL.canParse(origin) ||
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
      "application/json"
  )
    return false;
  const site = new URL(origin);
  return (
    site.origin === origin &&
    site.host === req.headers.get("host") &&
    (site.protocol === "https:" ||
      (!options.secure && site.protocol === "http:"))
  );
}
export const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
