import {
  current,
  client,
  alias,
  digest,
  reply,
  sameOrigin,
  saveSession,
  clearSession,
} from "@/lib/server";
import { origin } from "@/lib/proof";
import { InputError, required, password } from "@/lib/validate";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return reply({ error: "Invalid request." }, 403);
  try {
    const form = await req.json();
    const action = form.action;
    if (action === "logout") {
      try {
        const session = await current();
        if (session) await client().auth.admin.signOut(session.token, "local");
      } finally {
        await clearSession();
      }
      return reply({ ok: true });
    }
    if (!["signup", "login"].includes(action))
      return reply({ error: "Unknown action." }, 400);
    const login = required(
      form.login,
      "your email or username",
      160,
    ).toLowerCase();
    if (
      !/^(?:[a-z0-9._-]{3,50}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(login) ||
      login.endsWith("@petal.invalid")
    )
      throw new InputError(
        "Enter an email or a username of at least 3 characters.",
      );
    const pw = password(form.password, action === "signup");
    const db = client();
    const isMail = login.includes("@");
    if (action === "signup") {
      const name = required(form.name, "your name", 60);
      if (isMail) {
        const { data, error } = await db.auth.signUp({
          email: login,
          password: pw,
          options: { data: { name }, emailRedirectTo: origin(req) + "/login" },
        });
        if (
          error?.code === "email_address_not_authorized" ||
          error?.status === 429 ||
          error?.status === 500
        )
          throw new InputError(
            "Verification mail is unavailable. Try again later or register with a username instead.",
          );
        if (error || data.user?.identities?.length === 0)
          throw new InputError(
            error?.code === "weak_password"
              ? "Please choose a stronger password."
              : "Could not register. If this account exists, sign in or reset your password.",
          );
        if (!data.session)
          return reply({
            message: "Check your inbox to verify your email, then sign in.",
          });
        await saveSession(data.session, login);
        return reply({ ok: true });
      }
      const bucket = digest(
        req.headers.get("x-real-ip") ||
          req.headers.get("x-forwarded-for")?.split(",")[0] ||
          "local",
      );
      const res = await fetch(
        process.env.SUPABASE_URL + "/functions/v1/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: process.env.SUPABASE_PUBLISHABLE_KEY!,
            "x-registration-key": process.env.REGISTRATION_KEY!,
          },
          body: JSON.stringify({
            email: alias(login),
            name,
            password: pw,
            bucket,
          }),
        },
      );
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new InputError(
          err?.error || "Registration unavailable. Please try again.",
        );
      }
    }
    // Legacy username accounts can contain an @ sign, including the judging account.
    let { data, error } = await db.auth.signInWithPassword({
      email: alias(login),
      password: pw,
    });
    if (error?.code === "invalid_credentials" && isMail)
      ({ data, error } = await db.auth.signInWithPassword({
        email: login,
        password: pw,
      }));
    if (error || !data.session)
      return reply(
        {
          error:
            error?.status === 429
              ? "Too many attempts. Please wait a moment."
              : "Incorrect email, username or password.",
        },
        401,
      );
    await saveSession(data.session, login);
    return reply({ ok: true });
  } catch (e) {
    if (e instanceof InputError) return reply({ error: e.message }, 400);
    return reply(
      { error: "The account service is unavailable. Please try again." },
      503,
    );
  }
}
