"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { Garden } from "@/components/Garden";
import { Spark } from "@/components/Flower";
import Password from "@/components/Password";
import "./login.css";
export default function Login() {
  const [join, setJoin] = useState(false),
    [error, setError] = useState(""),
    [pending, busy] = useState(false);
  useEffect(() => {
    const error = new URLSearchParams(location.search).get("error");
    if (error)
      setError(
        error === "expired"
          ? "That link expired. Try again in the same browser."
          : "Sign-in was cancelled. Please try again.",
      );
  }, []);
  async function oauth(provider: string) {
    busy(true);
    setError("");
    try {
      const r = await fetch("/auth/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider }),
      });
      const j = await r.json();
      if (j.url) location.assign(j.url);
      else setError(j.error);
    } catch {
      setError("Sign-in is unavailable. Please try again.");
    } finally {
      busy(false);
    }
  }
  return (
    <main className="entry">
      <section className="intro">
        <Logo />
        <h1>
          One task
          <br />
          <em>at a time.</em>
        </h1>
        <svg aria-hidden className="sky" viewBox="0 0 365 80">
          <Spark x={287} y={44} />
          <Spark x={315} y={20} r={0.5} />
        </svg>
        <Garden fraction={0.75} />
      </section>
      <section className="login">
        <form
          key={String(join)}
          onSubmit={async (e) => {
            e.preventDefault();
            if (pending) return;
            const fields = Object.fromEntries(new FormData(e.currentTarget));
            busy(true);
            setError("");
            try {
              const res = await fetch("/api/account", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...fields,
                  action: join ? "signup" : "login",
                }),
              });
              const json = await res.json();
              if (!res.ok || json.message) {
                if (json.message) setJoin(false);
                setError(json.error || json.message);
                return;
              }
              location.replace("/");
            } catch {
              setError("Could not reach Petal. Check your connection.");
            } finally {
              busy(false);
            }
          }}
        >
          <h2>{join ? "Create an account" : "Welcome back"}</h2>
          <p className="muted">
            {join
              ? "Use a username to start right away. For password recovery, use an email and verify it first."
              : "Sign in to your lists."}
          </p>
          {join && (
            <label className="field">
              Your name
              <input
                name="name"
                autoComplete="name"
                required
                maxLength={60}
                placeholder="Your name"
              />
            </label>
          )}
          <label className="field">
            Email or username
            <input
              name="login"
              autoCapitalize="none"
              spellCheck="false"
              autoComplete="username"
              required
              maxLength={160}
              placeholder={
                join ? "e.g. adwoa23 or you@example.com" : "you@example.com"
              }
            />
          </label>
          <Password create={join} />
          {!join && (
            <Link className="forgot" href="/reset">
              Forgot password?
            </Link>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button className="primary submit" disabled={pending}>
            {pending ? "Please wait…" : join ? "Create account" : "Sign in"}
          </button>
          <div className="or">or continue with</div>
          <div className="social">
            {["Google", "GitHub"].map((p) => (
              <button
                key={p}
                disabled={pending}
                type="button"
                className="outline"
                onClick={() => oauth(p.toLowerCase())}
              >
                {p}
              </button>
            ))}
          </div>
          <p className="switch">
            {join ? "Already registered?" : "New here?"}{" "}
            <button
              type="button"
              className="text"
              onClick={() => {
                setJoin(!join);
                setError("");
              }}
            >
              {join ? "Sign in" : "Create an account"}
            </button>
          </p>
        </form>
      </section>
    </main>
  );
}
