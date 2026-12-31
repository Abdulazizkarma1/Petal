# Petal

[Open Petal](https://petal-ashen.vercel.app) · [Build and test history](https://github.com/Abdulazizkarma1/Petal/actions)

Petal is a shared to-do list for the ATF warm-up. Each task you complete fills another part of the flower. Create, rename or delete lists, edit tasks, mark them done or reopen them, add due dates, drag the handles, filter and clear finished work. Switch between light and dark in the sidebar.

## Try it

Register with a username and password, or use the judging account supplied privately. Open **Demo day** to see overdue, open and completed work. Tab to a task handle and press ↑ or ↓ to move it while **All** is selected. Use Enter on a task to edit it and Escape to close a dialog.

From **Share**, invite a registered username or verified address. Send the one-use code privately. The recipient uses **Join list** within seven days. Editors can change tasks. Only the owner can rename, delete or manage access. Shared changes refresh on focus and about every 30 seconds.

## Run locally

The UI uses React, Next.js App Router and TypeScript. Vercel serves the app. Supabase provides Auth, PostgreSQL with row-level security, and a small Edge Function for username registration. The Next.js server holds sessions in HTTP-only cookies and queries the database with the signed-in user's token.

1. Install Node.js 24 and the Supabase CLI. Create a fresh Supabase project with email and password authentication. Leave anonymous sign-in off.
2. Run `npm ci`, then `cp .env.example .env.local`. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` from the project. Keep the local `APP_URL`. Never add the service role key to the web app.
3. Run `supabase login`, `supabase link --project-ref YOUR_REF`, then `supabase db push` to apply the migrations in order.
4. Run `node scripts/registration-key.mjs`. It fills the private `REGISTRATION_KEY` in your local file. Run its printed SQL in the project's SQL editor to install the matching digest.
5. Run `supabase functions deploy register --no-verify-jwt`. The function checks the server's registration key and rate limits attempts before creating a username account.
6. Run `npm run dev` and open http://localhost:3000. To deploy, set the same server variables on Vercel with the public origin as `APP_URL`. Use the Next.js preset.

## Authentication limits

Username accounts work without a mailbox and cannot receive reset links. The original judging username looks like an email address. It has no inbox. New email registrations require verification. Configure Supabase SMTP for public delivery, enable Google and GitHub with their own OAuth credentials, and register the Supabase Auth callback in each provider dashboard. Set the Supabase site URL to the app origin and allow the app's `/login` and `/auth/callback` URLs. Open recovery links in the same browser.

At the last production check, both social providers were disabled. Public email verification and recovery delivery remain unverified. Use username registration to try Petal immediately.

## Checks

Run `npm test`, `npm run check`, `npm run build`, `npx playwright install chromium`, and `npx playwright test`. Playwright uses a workspace fixture and an isolated Auth server on ports 3187 and 3190. It exercises keyboard navigation, dialog behavior, automated WCAG checks, both OAuth callbacks and the reset flow. These tests do not deliver email or use real Google or GitHub credentials. GitHub Actions also applies the migrations and exercises access policies as two users on a disposable PostgreSQL instance on every push and pull request. Never run `tests/database.sql` against an existing project.

For an optional sample workspace, replace the two placeholders in `scripts/demo.sql` with dedicated test user IDs before running it in the SQL editor. It replaces the six named sample lists for those users. Keep credentials outside Git.
