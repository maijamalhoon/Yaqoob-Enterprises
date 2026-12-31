import { SAVED_AT_KEY } from "./page-store.mjs";

const SHOWN_KEY = "notices-shown";

/**
 * A notice can start or end at a set time with nobody saving anything. Every five
 * minutes this looks at which notices are showing now, and only when that list has
 * changed does it mark the pages as out of date, the same way an admin save does.
 */
export async function watchNotices(env, { supabaseUrl, supabaseKey, buildId, fetcher = fetch }) {
  const response = await fetcher(`${supabaseUrl}/rest/v1/announcements?select=id&is_active=eq.true&order=id`, {
    headers: { apikey: supabaseKey },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Notices could not be read: ${response.status}`);
  const showing = (await response.json()).map((notice) => notice.id).join(",");
  const kv = env.NEXT_TAG_CACHE_KV;
  const before = await kv.get(SHOWN_KEY);
  if (before === showing) return "same";
  if (before !== null) {
    const now = String(Date.now());
    await Promise.all([`${buildId}/site-data`, `${buildId}/_N_T_/layout`, SAVED_AT_KEY].map((key) => kv.put(key, now)));
  }
  await kv.put(SHOWN_KEY, showing);
  return before === null ? "first" : "changed";
}
