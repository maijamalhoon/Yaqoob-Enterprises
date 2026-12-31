import { defineCloudflareConfig, getCloudflareContext } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import { KVNextModeTagCache } from "@opennextjs/cloudflare/overrides/tag-cache/kv-next-tag-cache";

/** An admin save also tells the page store (cloudflare/page-store.mjs) that its pages are out of date. */
class SiteTagCache extends KVNextModeTagCache {
  async writeTags(tags: Parameters<KVNextModeTagCache["writeTags"]>[0]) {
    await super.writeTags(tags);
    if (tags.length > 0) await getCloudflareContext().env.NEXT_TAG_CACHE_KV?.put("site-saved-at", String(Date.now()));
  }
}

const config = defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: new SiteTagCache(),
  queue: doQueue,
  // Ready-made pages are answered without starting the Next.js server.
  enableCacheInterception: true,
});

// "npm run build" makes the Cloudflare version, so name the Next.js build itself here.
config.buildCommand = "npx next build";

export default config;
