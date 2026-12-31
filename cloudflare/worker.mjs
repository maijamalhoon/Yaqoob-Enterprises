import app from "../.open-next/worker.js";
import buildId from "../.next/BUILD_ID";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../lib/env.ts";
import { OLD_SITE_HOST, SITE_ADDRESS } from "../lib/site-address.ts";
import { recordVisit } from "../lib/record-visit.ts";
import { isSignedIn, withPageStore } from "./page-store.mjs";

export { DOQueueHandler } from "../.open-next/worker.js";

const mainHost = new URL(SITE_ADDRESS).host;

const pages = withPageStore(app, {
  mainHost,
  redirectHosts: [`www.${mainHost}`, OLD_SITE_HOST],
  buildId: buildId.trim(),
});

export default {
  async fetch(request, env, ctx) {
    // Counting a visit is the only work most visitors cause, so do it without starting Next.js.
    if (request.method === "POST" && new URL(request.url).pathname === "/api/analytics" && !isSignedIn(request)) {
      return recordVisit(request, {
        siteUrl: SITE_ADDRESS,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || SUPABASE_URL,
        supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY,
        ingestSecret: env.ANALYTICS_INGEST_SECRET,
        nodeEnv: "production",
        country: request.cf?.country,
        city: request.cf?.city,
      });
    }
    return pages.fetch(request, env, ctx);
  },
};
