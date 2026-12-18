// Wraps the OpenNext-generated worker so Cloudflare Cron Triggers can call the
// same /api/cron routes that Vercel Cron used to call.
// @ts-expect-error `.open-next/worker.js` is generated at build time
import { default as openNextWorker } from "./.open-next/worker.js";

// Cron expression (see wrangler.jsonc "triggers") -> route to call.
const CRON_ROUTES: Record<string, string> = {
  "0 0 * * SUN": "/api/cron/purge-stale-data",
  "0 0 * * 1": "/api/cron/purge-stale-data", // same schedule, numeric form (1 = Sunday on Cloudflare)
  "0 1 * * *": "/api/cron/subscription-expiry",
};

type WorkerEnv = {
  CRON_SECRET?: string;
  NEXT_PUBLIC_APP_URL?: string;
  NEXT_PUBLIC_ROOT_DOMAIN?: string;
};

export default {
  fetch: openNextWorker.fetch,

  async scheduled(
    controller: ScheduledController,
    env: WorkerEnv,
    ctx: ExecutionContext,
  ) {
    const path = CRON_ROUTES[controller.cron];
    if (!path) {
      console.error(`No cron route mapped for "${controller.cron}"`);
      return;
    }

    const origin =
      env.NEXT_PUBLIC_APP_URL ||
      `https://${env.NEXT_PUBLIC_ROOT_DOMAIN || "freshpoint.com.ng"}`;

    const request = new Request(`${origin}${path}`, {
      headers: { authorization: `Bearer ${env.CRON_SECRET ?? ""}` },
    });

    // Call the app directly instead of over the network.
    const response = await openNextWorker.fetch(request, env, ctx);
    if (!response.ok) {
      console.error(`Cron ${path} failed with status ${response.status}`);
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
