import { cookies } from "next/headers";
import { proofClient, origin } from "@/lib/proof";
import { sameOrigin, reply, current, clearSession, client } from "@/lib/server";
import { password, InputError } from "@/lib/validate";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return reply({ error: "Invalid request." }, 403);
  try {
    const form = await req.json();
    if (form.action === "recover") {
      const email = String(form.email || "")
        .trim()
        .toLowerCase();
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        email.endsWith("@petal.invalid")
      )
        throw new InputError("Enter a valid email address.");
      const db = await proofClient();
      const { error } = await db.auth.resetPasswordForEmail(email, {
        redirectTo: origin(req) + "/auth/callback",
      });
      if (error)
        return reply(
          { error: "Recovery mail is unavailable. Please try again later." },
          503,
        );
      return reply({
        message:
          "If you have a verified email account, open the link in this browser within 30 minutes.",
      });
    }
    const jar = await cookies(),
      auth = await current();
    if (
      form.action !== "change" ||
      !auth ||
      jar.get("petal-recovery")?.value !== auth.user.id
    )
      return reply(
        { error: "Your link has expired. Request another email." },
        403,
      );
    const pw = password(form.password, true);
    const updated = await fetch(process.env.SUPABASE_URL + "/auth/v1/user", {
      method: "PUT",
      headers: {
        apikey: process.env.SUPABASE_PUBLISHABLE_KEY!,
        Authorization: "Bearer " + auth.token,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password: pw }),
    });
    if (!updated.ok)
      throw new InputError(
        "Choose a different password or request a new link.",
      );
    await client().auth.admin.signOut(auth.token, "global");
    await clearSession();
    jar.delete("petal-recovery");
    return reply({
      message: "Your password was updated. Sign in with the new password.",
    });
  } catch (e) {
    return reply(
      {
        error: e instanceof InputError ? e.message : "Recovery is unavailable.",
      },
      400,
    );
  }
}
