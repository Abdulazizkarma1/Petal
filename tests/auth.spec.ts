import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import { once } from "node:events";

const headers = { Origin: "http://127.0.0.1:3187" };
const user = {
  id: "sample-user",
  email: "person@example.com",
  user_metadata: {},
  app_metadata: {},
  aud: "authenticated",
};
let changed = false;
// Only emulate the external auth service. The built Next routes, SDK, cookies,
// verifier storage and recovery redirect run as they do on the server.
const auth = createServer(async (req, res) => {
  const path = new URL(req.url!, "http://127.0.0.1:3190").pathname;
  res.setHeader("content-type", "application/json");
  let data = "";
  for await (const chunk of req) data += chunk;
  const body = data ? JSON.parse(data) : {};
  if (path === "/auth/v1/settings")
    return res.end(
      JSON.stringify({ external: { google: true, github: true } }),
    );
  if (
    path === "/auth/v1/recover" &&
    body.email === user.email &&
    body.code_challenge
  )
    return res.end("{}");
  if (
    path === "/auth/v1/token" &&
    body.code_verifier &&
    body.auth_code === "test-code"
  ) {
    return res.end(
      JSON.stringify({
        user,
        access_token: "test.jwt.session",
        refresh_token: "test-refresh",
        token_type: "bearer",
        expires_in: 3600,
      }),
    );
  }
  if (path === "/auth/v1/user") {
    if (req.method === "PUT" && body.password === "fixture-only-123")
      changed = true;
    return res.end(JSON.stringify(user));
  }
  if (path === "/auth/v1/logout") return res.end("{}");
  res.statusCode = 400;
  res.end(JSON.stringify({ message: "Unexpected fixture request" }));
});
test.beforeAll(async () => {
  auth.listen(3190, "127.0.0.1");
  await once(auth, "listening");
});
test.afterAll(() => {
  auth.closeAllConnections();
  auth.close();
});

test("recovery requires proof, updates the password and signs out", async ({
  request,
}) => {
  const data = { action: "change", password: "fixture-only-123" };
  expect(
    (await request.post("/api/recovery", { headers, data })).status(),
  ).toBe(403);
  const start = await request.post("/api/recovery", {
    headers,
    data: { action: "recover", email: user.email },
  });
  expect(start.status()).toBe(200);
  const redirect = await request.get("/auth/callback?code=test-code", {
    maxRedirects: 0,
  });
  expect(redirect.headers().location).toBe(headers.Origin + "/reset?change=1");
  expect(
    (await request.post("/api/recovery", { headers, data })).status(),
  ).toBe(200);
  expect(changed).toBe(true);
  expect(
    (await request.post("/api/recovery", { headers, data })).status(),
  ).toBe(403);
});
for (const provider of ["github", "google"]) {
  test(
    provider + " uses a provider-specific PKCE redirect",
    async ({ request }) => {
      const r = await request.post("/auth/start", {
        headers,
        data: { provider },
      });
      expect(r.status()).toBe(200);
      const url = new URL((await r.json()).url);
      expect(url.searchParams.get("provider")).toBe(provider);
      expect(url.searchParams.get("redirect_to")).toBe(
        headers.Origin + "/auth/callback",
      );
      expect(url.searchParams.get("code_challenge")).toBeTruthy();
      const redirect = await request.get("/auth/callback?code=test-code", {
        maxRedirects: 0,
      });
      expect(redirect.headers().location).toBe(headers.Origin + "/");
      const session = (await request.storageState()).cookies;
      expect(
        session.some(
          (cookie) => cookie.httpOnly && cookie.name === "petal-session",
        ),
      ).toBe(true);
      expect(session.some((cookie) => cookie.name === "petal-recovery")).toBe(
        false,
      );
    },
  );
}
