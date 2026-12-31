import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import kvIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import kvNextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/kv-next-tag-cache";

const config = defineCloudflareConfig({
  incrementalCache: kvIncrementalCache,
  tagCache: kvNextTagCache,
  queue: doQueue,
  // Ready-made pages are answered without starting the Next.js server.
  enableCacheInterception: true,
});

// "npm run build" makes the Cloudflare version, so name the Next.js build itself here.
config.buildCommand = "npx next build";

export default config;
