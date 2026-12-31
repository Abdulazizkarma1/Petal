import { proofClient, origin } from "@/lib/proof";
import { reply, sameOrigin } from "@/lib/server";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return reply({ error: "Invalid request." }, 403);
  const { provider } = await req.json();
  if (provider !== "google" && provider !== "github")
    return reply({ error: "Unknown provider." }, 400);
  const name = provider === "google" ? "Google" : "GitHub";
  const settings = await fetch(process.env.SUPABASE_URL + "/auth/v1/settings", {
    headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY! },
    cache: "no-store",
  });
  if (!settings.ok || !(await settings.json()).external?.[provider])
    return reply(
      {
        error:
          name + " sign-in is not enabled yet. Use your password to continue.",
      },
      503,
    );
  const db = await proofClient();
  const { data, error } = await db.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: origin(req) + "/auth/callback",
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url)
    return reply({ error: name + " sign-in is unavailable. Try again." }, 503);
  return reply({ url: data.url });
}
