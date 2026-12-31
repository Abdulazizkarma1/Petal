import { proofClient, origin } from "@/lib/proof";
import { saveSession, options } from "@/lib/server";
import { cookies } from "next/headers";
export async function GET(req: Request) {
  const url = new URL(req.url),
    code = url.searchParams.get("code");
  const back = (path: string) => Response.redirect(origin(req) + path, 303);
  if (!code) return back("/login?error=cancelled");
  const db = await proofClient();
  const { data, error } = await db.auth.exchangeCodeForSession(code);
  if (error || !data.session || !data.user?.email || data.user.is_anonymous)
    return back("/login?error=expired");
  await saveSession(data.session, data.user.email);
  if ("redirectType" in data && data.redirectType === "recovery") {
    const jar = await cookies();
    jar.set("petal-recovery", data.user.id, { ...options, maxAge: 600 });
    return back("/reset?change=1");
  }
  return back("/");
}
