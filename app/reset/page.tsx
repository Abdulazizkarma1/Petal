"use client";
import { useState, useEffect } from "react";
import { Logo } from "@/components/Logo";
import Password from "@/components/Password";
import Link from "next/link";
import "../login/login.css";
export default function Reset() {
  const [change, setChange] = useState(false),
    [message, say] = useState(""),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => setChange(location.search.includes("change=1")), []);
  return (
    <main className="center">
      <section className="login recovery">
        <Logo />
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            wait(true);
            fail("");
            try {
              const response = await fetch("/api/recovery", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: change ? "change" : "recover",
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                }),
              });
              const json = await response.json();
              if (json.error) fail(json.error);
              else say(json.message);
            } catch {
              fail("Network error. Try again.");
            } finally {
              wait(false);
            }
          }}
        >
          <h2>{change ? "New password" : "Reset password"}</h2>
          {message ? (
            <p role="status">{message}</p>
          ) : (
            <>
              <p className="muted">
                {change
                  ? "Choose a password you haven’t used before."
                  : "Enter the verified email for your account. Username-only accounts cannot receive email."}
              </p>
              {change ? (
                <Password create />
              ) : (
                <label className="field">
                  Email
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    name="email"
                  />
                </label>
              )}
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button className="primary submit" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : change
                    ? "Save new password"
                    : "Send reset link"}
              </button>
            </>
          )}
          <p className="switch">
            <Link href="/login">Back to sign in</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
