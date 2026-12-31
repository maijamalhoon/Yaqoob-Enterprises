import type { CacheEntryType, CacheValue, IncrementalCache } from "@opennextjs/aws/types/overrides.js";
import kvPages from "@opennextjs/cloudflare/overrides/incremental-cache/kv-incremental-cache";
import shippedPages, { NAME } from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * The pages made at build time go out with the site's own files, so a new version
 * costs none of the free plan's 1,000 KV writes a day. Only pages made again after
 * a save are written to KV, and those are looked up first.
 */
class ReadyPagesCache implements IncrementalCache {
  // OpenNext goes by this name when it ships the build's pages with the site.
  name = NAME;

  async get<Kind extends CacheEntryType = "cache">(key: string, kind?: Kind) {
    return (await kvPages.get(key, kind)) ?? shippedPages.get(key, kind);
  }

  set<Kind extends CacheEntryType = "cache">(key: string, value: CacheValue<Kind>, kind?: Kind) {
    return kvPages.set(key, value, kind);
  }

  delete(key: string) {
    return kvPages.delete(key);
  }
}

const readyPages = new ReadyPagesCache();
export default readyPages;
