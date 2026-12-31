import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { options } from "./server";
export async function proofClient() {
  const jar = await cookies();
  // Keep only the PKCE verifier. User sessions are handled by saveSession.
  const storage = {
    getItem: (key: string) =>
      key.endsWith("code-verifier")
        ? jar.get("petal-proof")?.value || null
        : null,
    setItem: (key: string, value: string) => {
      if (key.endsWith("code-verifier"))
        jar.set("petal-proof", value, { ...options, maxAge: 1800 });
    },
    removeItem: (key: string) => {
      if (key.endsWith("code-verifier")) jar.delete("petal-proof");
    },
  };
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        persistSession: true,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storage,
        flowType: "pkce",
      },
    },
  );
}
export function origin(req: Request) {
  return process.env.APP_URL || new URL(req.url).origin;
}
