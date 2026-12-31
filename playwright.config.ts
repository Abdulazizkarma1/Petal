import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:3187";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    env: {
      SUPABASE_URL: "http://127.0.0.1:3190",
      SUPABASE_PUBLISHABLE_KEY: "local-supabase-fixture",
      APP_URL: baseURL,
    },
    command: "npm run start -- -H 127.0.0.1 -p 3187",
    url: baseURL + "/login",
    timeout: 30000,
  },
});
