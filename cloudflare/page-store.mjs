/**
 * Keeps finished public pages in Workers KV and answers with them as they are.
 *
 * A visitor never waits for a page to be drawn, and never meets the free plan's
 * computing limit: when a page is out of date the stored one is sent, and a new
 * one is made in a separate request. If that fails, the stored page stays.
 */
const KEEP_MS = 24 * 60 * 60 * 1000;
/**
 * KV can take a minute to show a save everywhere, so new pages are made this long after it, once.
 * That also spares the free plan's 1,000 KV writes a day when the admin saves many times in a row.
 */
const SETTLE_MS = 90 * 1000;
const STAMP_MEMORY_MS = 20 * 1000;
const RETRY_MS = 20 * 1000;
export const SAVED_AT_KEY = "site-saved-at";
export const REFRESH_HEADER = "x-page-store-refresh";

const SEGMENT = /^\/[\w$()[\].@!%/-]{0,200}$/;
const SIGNED_IN = /(?:^|;\s*)sb-[\w-]+-auth-token/;
const BYPASS_HEADERS = ["next-action", "x-prerender-revalidate", "range", "authorization"];
const encoder = new TextEncoder();
const decoder = new TextDecoder();

let stamp = { value: 0, readAt: 0 };
const refreshing = new Map();

export function resetMemory() {
  stamp = { value: 0, readAt: 0 };
  refreshing.clear();
}

export function isSignedIn(request) {
  return SIGNED_IN.test(request.headers.get("cookie") || "");
}

/** The name a public page is stored under, or null when this request is not for one. */
export function storeKey(request, url, buildId) {
  if (request.method !== "GET") return null;
  if (/^\/(admin|api|_next|cdn-cgi)(\/|$)/.test(url.pathname)) return null;
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return null;
  if (BYPASS_HEADERS.some((name) => request.headers.has(name))) return null;
  // The shop's own people see what they just saved, not the stored page.
  if (isSignedIn(request)) return null;
  const rsc = request.headers.get("rsc");
  const prefetch = request.headers.get("next-router-prefetch");
  const segment = request.headers.get("next-router-segment-prefetch");
  if (rsc !== null && rsc !== "1") return null;
  if (prefetch !== null && !/^[12]$/.test(prefetch)) return null;
  if (segment !== null && !SEGMENT.test(segment)) return null;
  const key = `page/${buildId}${url.pathname}|${rsc || 0}|${prefetch || 0}|${segment || ""}`;
  return key.length > 480 ? null : key;
}

/** Only pages Next.js marks as shared: the same for everybody, no cookies. Pages drawn per visit are "private". */
export function isStorable(response) {
  const control = response.headers.get("cache-control") || "";
  return response.status === 200
    && /^text\/(html|x-component)/.test(response.headers.get("content-type") || "")
    && /\bs-maxage=\d/.test(control)
    && !/private|no-store/.test(control)
    && !response.headers.has("set-cookie");
}

function pack(response, body, storedAt) {
  const headers = [...response.headers].filter(([name]) => !["cache-control", "x-robots-tag", "x-opennext-cache", "x-nextjs-cache", "date", "content-length"].includes(name));
  const head = encoder.encode(`${JSON.stringify({ storedAt, headers })}\n`);
  const packed = new Uint8Array(head.length + body.byteLength);
  packed.set(head);
  packed.set(new Uint8Array(body), head.length);
  return packed;
}

function unpack(buffer) {
  const bytes = new Uint8Array(buffer);
  const end = bytes.indexOf(10);
  const { storedAt, headers } = JSON.parse(decoder.decode(bytes.subarray(0, end)));
  return { storedAt, headers: new Headers(headers), body: bytes.subarray(end + 1) };
}

function finish(headers, url, mainHost) {
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  if (url.host === mainHost) headers.delete("x-robots-tag");
  else headers.set("x-robots-tag", "noindex, nofollow");
  return headers;
}

async function savedAt(kv) {
  const now = Date.now();
  if (now - stamp.readAt > STAMP_MEMORY_MS) {
    stamp = { value: Number(await kv.get(SAVED_AT_KEY)) || 0, readAt: now };
  }
  return stamp.value;
}

export function withPageStore(app, { mainHost, redirectHosts, buildId }) {
  async function makeAndStore(request, url, key, env, ctx) {
    const response = await app.fetch(request, env, ctx);
    if (!isStorable(response)) return response;
    const body = await response.arrayBuffer();
    ctx.waitUntil(
      env.NEXT_INC_CACHE_KV.put(key, pack(response, body, Date.now()), { expirationTtl: 30 * 24 * 60 * 60 })
        .catch((error) => console.error("Page store: could not save", key, error?.message)),
    );
    return new Response(body, { status: 200, headers: finish(new Headers(response.headers), url, mainHost) });
  }

  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const key = redirectHosts.includes(url.hostname) ? null : storeKey(request, url, buildId);

      if (!key) {
        // Without a sign-in cookie nobody is signed in, so there is no page to draw.
        if (request.method === "GET" && !request.headers.has("rsc") && !redirectHosts.includes(url.hostname)
          && /^\/admin(\/|$)/.test(url.pathname)
          && !/^\/admin\/(login|logout|auth|manifest\.webmanifest)(\/|$)/.test(url.pathname)
          && !isSignedIn(request)) {
          return new Response(null, {
            status: 307,
            headers: { location: new URL("/admin/login", url).href, "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" },
          });
        }
        return app.fetch(request, env, ctx);
      }

      if (request.headers.has(REFRESH_HEADER)) return makeAndStore(request, url, key, env, ctx);

      let stored = null;
      let changedAt = 0;
      try {
        const [buffer, saved] = await Promise.all([env.NEXT_INC_CACHE_KV.get(key, "arrayBuffer"), savedAt(env.NEXT_TAG_CACHE_KV)]);
        changedAt = saved;
        if (buffer) stored = unpack(buffer);
      } catch (error) {
        console.error("Page store: could not read", key, error?.message);
        return app.fetch(request, env, ctx);
      }
      if (!stored) return makeAndStore(request, url, key, env, ctx);

      const now = Date.now();
      const current = now - stored.storedAt < KEEP_MS && (changedAt === 0 || stored.storedAt > changedAt + SETTLE_MS);
      if (!current && now > changedAt + SETTLE_MS && now - (refreshing.get(key) || 0) > RETRY_MS) {
        if (refreshing.size > 500) refreshing.clear();
        refreshing.set(key, now);
        const again = new Request(request.url, { headers: new Headers(request.headers) });
        again.headers.set(REFRESH_HEADER, "1");
        ctx.waitUntil(
          env.WORKER_SELF_REFERENCE.fetch(again)
            .then((response) => response.arrayBuffer())
            .catch((error) => console.error("Page store: could not refresh", key, error?.message)),
        );
      }

      const headers = finish(stored.headers, url, mainHost);
      headers.set("x-page-store", current ? "ready" : "refreshing");
      const etag = headers.get("etag");
      if (etag && (request.headers.get("if-none-match") || "").replaceAll("W/", "").split(/,\s*/).includes(etag.replace("W/", ""))) {
        return new Response(null, { status: 304, headers });
      }
      return new Response(stored.body, { status: 200, headers });
    },
  };
}
