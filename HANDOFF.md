# Handoff: moving FreshPoint from Vercel to Cloudflare Workers

Written Fri 2026-12-18, about 13:10 Africa/Lagos (UTC+01:00). Read this top to bottom, then continue from "Where I stopped".

## 1. The goal

The user (maooghenem@gmail.com, GitHub `maooghene`) has a Next.js app, **FreshPoint**, repo `https://github.com/maooghene/freshpoint`. It was deployed on Vercel. They want it deployed on **Cloudflare Workers** through Workers Builds (Cloudflare builds from GitHub on every push to `main`). The production domain is **freshpoint.com.ng**. Their original build failed with `npx vinext-cloudflare deploy` -> npm 404, because that package does not exist.

## 2. Key decisions and why

- **vinext was rejected.** The real command is `npx @vinext/cloudflare deploy`, but vinext only supports Next.js 16. The project is on **Next 15.5.20**.
- **OpenNext Cloudflare adapter chosen** (`@opennextjs/cloudflare` 1.21.x, `wrangler` 4.x). It supports Next 15. Standard (edge) middleware is supported. The Clerk middleware in `middleware.ts` is edge-style, so that is fine.
- `nodejs_compat` is required because the app uses `pg`, `nodemailer` and `web-push`.
- Next.js version note: the repo's `AGENTS.md` says "This is NOT the Next.js you know ... read `node_modules/next/dist/docs/` before writing code". No Next.js app code was written, only config, so this was not needed. Read it if you change app code.

## 3. Stack facts about the app

- Next 15.5.20, React 19.2.4, Prisma 7.8.0 (`prisma-client-js` with `@prisma/adapter-pg` and a `pg` Pool, Neon Postgres), Clerk 7.5.x (middleware), Sentry (`@sentry/nextjs` 11.x via `withSentryConfig`), Inngest 4.x, Paystack, ImageKit, nodemailer (SMTP), web-push.
- `npm run build` = `prisma generate && next build`. `.npmrc` has `legacy-peer-deps=true`.
- `lib/prisma.ts` **throws at import time if `DATABASE_URL` and `DIRECT_URL` are both unset**, so the build needs `DATABASE_URL` as a build variable.
- `middleware.ts` does multi-tenant subdomain routing using `NEXT_PUBLIC_ROOT_DOMAIN`.
- Vercel crons in `vercel.json`: `/api/cron/purge-stale-data` (`0 0 * * 0`) and `/api/cron/subscription-expiry` (`0 1 * * *`). Cron handlers check `Authorization: Bearer $CRON_SECRET`.
- `app/api/cron/booking-reminders` exists but is not scheduled anywhere, and nothing in the code creates `BookingReminderLog` rows. It looks like an unfinished feature. It was deliberately **not** scheduled. The user does not remember what it is.

## 3b. Accounts and IDs (identifiers only, no secrets)

- Cloudflare account ID: `48c279bc61edfbde9e2c98b1408646de` (account name "Maooghenem@gmail.com's Account"). workers.dev subdomain: `maooghenem`.
- Worker name: `freshpoint` (created 2026-11-10). Worker script tag: `fe46cb25d3eb4996badb30e9cbb084ed`.
- Workers Builds trigger UUID: `c3bd14c2-87b4-40b2-82f0-af7e9a2abc45`. Branch filter: `main`. Repo connection: GitHub `maooghene/freshpoint`.
- Build IDs of note: `a3eb2cc5-7a6f-42e6-9553-a842c7f5b073` (commit e181337, failed, see below).

## 4. What has been done

### Git (all pushed to `main` of maooghene/freshpoint)

| Commit | What |
|---|---|
| 958692b | Add OpenNext Cloudflare config: `wrangler.jsonc`, `open-next.config.ts`, `custom-worker.ts`, scripts, `next.config.js` change, `.gitignore`, lockfile |
| e181337 | `keep_vars` in `wrangler.jsonc`; fallback domain changed to `freshpoint.com.ng` in `middleware.ts` and `custom-worker.ts`; `freshpoint.com.ng` images added to `next.config.js` |
| e01801b | `tsconfig.json`: exclude `custom-worker.ts` and `.open-next` from the Next type check |

A branch `cloudflare-deploy` (at e181337) also exists on the remote and can be deleted. `main` was fast-forwarded, so **pushing to `main` also redeploys the live Vercel site** (Vercel watches the same repo). That already happened for 2 pushes and is expected.

Commit trailers used: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` and a `Claude-Session:` line.

### Files created or changed

- `wrangler.jsonc`: name `freshpoint`, `main: custom-worker.ts`, `compatibility_date 2026-12-18`, flags `nodejs_compat` and `global_fetch_strictly_public`, `upload_source_maps`, `keep_vars: true`, assets dir `.open-next/assets` (binding `ASSETS`), observability on, cron triggers `["0 0 * * 0", "0 1 * * *"]`.
- `open-next.config.ts`: `defineCloudflareConfig()` (defaults).
- `custom-worker.ts`: wraps `.open-next/worker.js` and adds a `scheduled()` handler. It maps cron expression -> route (`0 0 * * 0` -> `/api/cron/purge-stale-data`, `0 1 * * *` -> `/api/cron/subscription-expiry`) and calls the app with `Authorization: Bearer <CRON_SECRET>`. The origin is `NEXT_PUBLIC_APP_URL`, else `https://<NEXT_PUBLIC_ROOT_DOMAIN or freshpoint.com.ng>`.
- `package.json` scripts added: `preview`, `deploy` (`opennextjs-cloudflare build && opennextjs-cloudflare deploy`), `cf-typegen`. Deps added: `@opennextjs/cloudflare`, dev dep `wrangler`.
- `next.config.js`: `initOpenNextCloudflareForDev()` called before `withSentryConfig`; image hosts for freshpoint.com.ng added.
- `.gitignore`: `.open-next`, `.wrangler`, `.dev.vars*`, `cloudflare-env.d.ts`.
- `tsconfig.json`: exclude list `["node_modules", ".open-next", "custom-worker.ts"]`.
- `package-lock.json` updated (needed so `npm clean-install` works in CI).

### Cloudflare settings changed through the API

- Build trigger commands: **build** = `npx opennextjs-cloudflare build`, **deploy** = `npx opennextjs-cloudflare deploy` (were `npm run build` and `npx wrangler deploy`).
- Build variables set (non-secret), copied from the Worker's runtime plain-text values: all `NEXT_PUBLIC_*` that existed (APP_URL, 6 Clerk, IMAGEKIT_PUBLIC_KEY, PAYSTACK_PUBLIC_KEY, SENTRY_DSN, VAPID_PUBLIC_KEY), plus `SENTRY_DSN`, `SENTRY_PROJECT`, plus `NEXT_PUBLIC_ROOT_DOMAIN=freshpoint.com.ng`.
- The user added `DATABASE_URL` and `CLERK_SECRET_KEY` as build **secrets** in the dashboard (Settings -> Builds -> Build variables and secrets). The dashboard showed them as "Secret / Value encrypted". The API listing endpoint did **not** show them (it still showed 14 variables). That mismatch was never resolved. The build log is the real test (see below).
- The user also added many runtime variables and secrets in the dashboard (Settings -> Variables and Secrets): Clerk, Paystack, ImageKit, SMTP, VAPID, Sentry, Inngest and others.

## 5. Latest build result

Build `a3eb2cc5-...` (commit e181337) **failed**, but with good news in the log: `prisma generate` worked and `Compiled successfully`, so the secrets and variables reach the build. It then failed in type-checking:

```
./custom-worker.ts:22:17
Type error: Cannot find name 'ScheduledController'.
```

Cause: Next type-checks every `**/*.ts`, and Cloudflare Worker types are not available to it. Fix was commit **e01801b** (exclude the file in `tsconfig.json`).

**The result of the build triggered by e01801b is NOT known.** I was interrupted while waiting for it.

## 6. Where I stopped / what to do next

1. **Check the latest Workers Build** (commit e01801b). Use the API calls in section 7. If it failed, read the log tail, fix, push, repeat. Pushes to `main` trigger builds.
2. Things that may break next, in rough order:
   - More type errors from Next's checker on other new files (`open-next.config.ts` is fine so far).
   - `next build` or OpenNext bundling problems with Sentry, `nodemailer`, `web-push` (Node-only) on Workers.
   - Prisma 7 + `pg` Pool on Workers at runtime. `lib/prisma.ts` makes a `Pool` with `max: 10`. If Neon connection errors appear, use Neon's pooled connection string and lower `max`.
   - `instrumentation.ts` / Sentry server config on Workers.
3. **Runtime variables the user still needs to fix or add** (set in the dashboard, not through chat):
   - Inngest: `INNGEST_EVENT_KEY` looked like `local_development` and there is `INNGEST_DEV_SET_SIGNING_KEY=true`. These look like local dev values. Production needs the real `INNGEST_EVENT_KEY` and `INNGEST_SIGNING_KEY`; delete the dev variable. Inngest keys are runtime-only (do not add them to build variables).
   - Possibly missing at runtime: `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`, `NEXT_PUBLIC_PAID_PLANS_ENABLED`, `HF_MODEL`, `AI_ENABLED`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The user uses `RESEND_API_KEY` too, but the code only reads SMTP vars.
   - `NEXT_PUBLIC_APP_URL` must be `https://freshpoint.com.ng`. A screenshot once showed a `http://localhost:...` value somewhere. The API showed no localhost in runtime plain-text variables, so it may have been stale.
   - `NEXT_PUBLIC_*` values are inlined at **build** time, so they must be in Build variables. Server-only secrets read at request time must be in runtime variables.
4. After the first successful deploy, test the `*.workers.dev` URL, then **move the domain** `freshpoint.com.ng` to the Worker (custom domain / DNS in Cloudflare). Do this last. Then update Clerk (domains / allowed origins / redirect URLs), the Clerk webhook URL (`/api/webhooks/...`), the Paystack webhook URL and the Inngest sync URL to the new host. Tenant subdomains (`*.freshpoint.com.ng`) need a wildcard route/DNS record.
5. Clean up later: remove the `crons` block from `vercel.json` once Vercel is retired; delete the `cloudflare-deploy` branch; delete the cache of old Vercel settings.
6. Optional: hard-coded `freshpoint.com` strings remain in `app/(public)/register-business/BasicInfoFields.tsx` (two spots, and the URL there looks buggy: `https://freshpoint.com{slug}` has no slash or dot), `components/ShareStoreButtons.tsx`, `app/admin/staff/page.tsx` (placeholder), and `lib/dashboard-helpers.ts` (fallback emails). They are cosmetic, but the share-URL ones affect users.

## 7. Cloudflare API calls I was using

The Cloudflare connector exposes `search` (OpenAPI spec), `execute` (runs JS with `cloudflare.request({method, path, body})` and an `accountId` variable) and `docs`. Another AI needs the Cloudflare connector connected in its own session, or its own API token. Useful calls:

Latest builds and log tail:
```js
async () => {
  const lst = await cloudflare.request({ method: "GET", path: `/accounts/${accountId}/builds/workers/fe46cb25d3eb4996badb30e9cbb084ed/builds` });
  const latest = (lst.result || [])[0] || {};
  const id = latest.build_uuid;
  const l = await cloudflare.request({ method: "GET", path: `/accounts/${accountId}/builds/builds/${id}/logs` });
  const lines = ((l.result && l.result.lines) || []).map(x => Array.isArray(x) ? x[1] : (x.message || String(x)));
  return { id, commit: latest.build_trigger_metadata?.commit_hash?.slice(0,7), outcome: latest.build_outcome, status: latest.status, tail: lines.slice(-40) };
}
```

Trigger details and build variables (names only):
```js
GET /accounts/{id}/builds/workers/fe46cb25d3eb4996badb30e9cbb084ed/triggers
GET /accounts/{id}/builds/triggers/c3bd14c2-87b4-40b2-82f0-af7e9a2abc45/environment_variables
PATCH the same path, body: { NAME: { is_secret: false, value: "..." } }
PATCH /accounts/{id}/builds/triggers/c3bd14c2-87b4-40b2-82f0-af7e9a2abc45   // build_command, deploy_command
POST  /accounts/{id}/builds/triggers/{trigger_uuid}/builds                    // start a build manually
```

Runtime bindings of the Worker (secret values are not readable, plain-text ones are):
```js
GET /accounts/{id}/workers/scripts/freshpoint/settings   // result.bindings[] with name, type (plain_text | secret_text), text
```

Note: the build-variables listing says secrets "appear as null", but in practice the two secrets the user saved in the dashboard were **not** listed. Do not conclude they are missing from that alone; the build log shows whether they reached the build.

## 8. Rules the user and I agreed on

- Never ask the user to paste secrets (database URL, Clerk keys, SMTP, Paystack, etc.) into chat. They enter them in the Cloudflare dashboard.
- Pushing to `main` deploys to Cloudflare (trigger watches `main`) and redeploys Vercel. Nothing real is served from Cloudflare yet because every Cloudflare build so far failed, so failed builds are harmless.
- Leave the domain move until the Cloudflare site works on `workers.dev`.
- The user is in Nigeria (Lagos). The sandbox I used blocked everything except package registries and GitHub (that is why I could not run the full build locally; Prisma's engine download host was blocked). Builds have to be verified through Cloudflare's own build logs.

## 9. Not in the repo

This file (`HANDOFF.md`) was committed to `main` at the request of a stop hook. It contains no secrets, only identifiers. Delete it from the repo once the migration is finished.
