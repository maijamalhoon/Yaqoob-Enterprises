import { DurableObject } from "cloudflare:workers";
import app from "../.open-next/worker.js";
import buildId from "../.next/BUILD_ID";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../lib/env.ts";
import { OLD_SITE_HOST, SITE_ADDRESS } from "../lib/site-address.ts";
import { recordVisit } from "../lib/record-visit.ts";
import { drawAndStore, isSignedIn, withPageStore } from "./page-store.mjs";

export { DOQueueHandler } from "../.open-next/worker.js";

const mainHost = new URL(SITE_ADDRESS).host;
const site = { mainHost, buildId: buildId.trim() };

/** Runs Next.js where it has time to: the admin, forms, and public pages that have to be made again. */
export class PageMaker extends DurableObject {
  fetch(request) {
    return drawAndStore(app, request, this.env, this.ctx, site);
  }
}

const pages = withPageStore(app, {
  ...site,
  redirectHosts: [`www.${mainHost}`, OLD_SITE_HOST],
  // The admin has a maker of its own, so that it never waits for the public pages.
  draw: (request, env, maker) => env.PAGE_MAKER.get(env.PAGE_MAKER.idFromName(maker)).fetch(request),
});

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.protocol === "http:" && url.host === mainHost) {
      url.protocol = "https:";
      return Response.redirect(url.href, 308);
    }
    // Counting a visit is the only work most visitors cause, so do it without starting Next.js.
    if (request.method === "POST" && url.pathname === "/api/analytics" && !isSignedIn(request)) {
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

export default worker;
