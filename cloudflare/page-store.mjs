/**
 * Keeps finished public pages in Workers KV and answers with them as they are.
 *
 * A visitor never waits for a page to be drawn: when a page is out of date the
 * stored one is sent, and a new one is made on the side. If that fails, the
 * stored page stays.
 *
 * Drawing pages and running the admin takes more than the 10 ms of computing the
 * free plan gives a Worker request, so "draw" does it in a Durable Object, which
 * gets 30 seconds (developers.cloudflare.com/durable-objects/platform/limits).
 */
const KEEP_MS = 24 * 60 * 60 * 1000;
/**
 * KV can take a minute to show a save everywhere, so new pages are made this long after it, once.
 * That also spares the free plan's 1,000 KV writes a day when the admin saves many times in a row.
 */
const SETTLE_MS = 90 * 1000;
const STAMP_MEMORY_MS = 20 * 1000;
const RETRY_MS = 20 * 1000;
/** Next.js handed out an old page while it makes a new one: look again after this long. */
const OLD_COPY_MS = 10 * 60 * 1000;
/** One page is written once in this time, however many visitors ask for it at the same moment. */
const SAME_PAGE_MS = 60 * 1000;
/** When KV takes no more writes today, pages are still served; writing is tried again after this long. */
const WRITE_PAUSE_MS = 10 * 60 * 1000;
export const SAVED_AT_KEY = "site-saved-at";
const REFRESH_HEADER = "x-page-store-refresh";

const SEGMENT = /^\/[\w$()[\].@!%/-]{0,200}$/;
const SIGNED_IN = /(?:^|;\s*)sb-[\w-]+-auth-token/;
const BYPASS_HEADERS = ["next-action", "x-prerender-revalidate", "range", "authorization"];
const STYLE_FILE = /<link rel="stylesheet" href="(\/_next\/static\/[^"?]+\.css)(\?[^"]*)?"[^>]*>/g;
const STYLE_HINT = /<link rel="preload"(?=[^>]* as="style")[^>]*>/g;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

let stamp = { value: 0, readAt: 0 };
const refreshing = new Map();
const written = new Map();
const styleTexts = new Map();
let writingPausedUntil = 0;

export function resetMemory() {
  stamp = { value: 0, readAt: 0 };
  refreshing.clear();
  written.clear();
  styleTexts.clear();
  writingPausedUntil = 0;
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

async function styleText(href, url, env) {
  if (!styleTexts.has(href)) {
    const response = await env.ASSETS.fetch(new Request(new URL(href, url)));
    const text = await response.text();
    if (!response.ok || /<\/style/i.test(text)) throw new Error(`${href} answered ${response.status}`);
    // Inside the page an address is no longer read from where the style file lies.
    styleTexts.set(href, text.replace(/url\((["']?)(?![a-z]+:|[/#"'])/gi, (_, quote) => `url(${quote}${href.slice(0, href.lastIndexOf("/") + 1)}`));
  }
  return styleTexts.get(href);
}

/**
 * Puts the styles inside a finished page, so that on a weak connection none of them can come late or
 * not at all. Next.js can do this itself (inlineCss), but then pages made in the Workers runtime broke
 * and every page carried its styles three times. The switched-off link is not downloaded (browsers look ahead for
 * style files and pass over "disabled", but not over a type that is no style): it tells
 * React that the page has this file already.
 */
export async function withStylesInside(html, headers, url, env) {
  const files = [...html.matchAll(STYLE_FILE)].map(([, href]) => href);
  if (files.length === 0) return html;
  let texts;
  try {
    texts = new Map(await Promise.all(files.map(async (href) => [href, await styleText(href, url, env)])));
  } catch (error) {
    console.error("Page store: styles stay in their files", url.pathname, error?.message);
    return html;
  }
  const hints = (headers.get("link") || "").split(/,\s*(?=<)/).filter((hint) => hint && !/as="?style/.test(hint));
  if (hints.length > 0) headers.set("link", hints.join(", "));
  else headers.delete("link");
  const etag = headers.get("etag");
  if (etag) headers.set("etag", etag.replace(/"$/, '-styled"'));
  return html
    .replace(STYLE_HINT, "")
    .replace(STYLE_FILE, (link, href) => `<style>${texts.get(href)}</style>${link.replace("<link ", "<link disabled type=\"text/plain\" ")}`);
}

function pack(headerList, body, storedAt) {
  const headers = [...headerList].filter(([name]) => !["cache-control", "x-robots-tag", "x-opennext-cache", "x-nextjs-cache", "date", "content-length"].includes(name));
  const head = encoder.encode(`${JSON.stringify({ storedAt, headers })}\n`);
  const packed = new Uint8Array(head.length + body.byteLength);
  packed.set(head);
  packed.set(body, head.length);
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

/** Runs where there is time to draw a page: makes the answer, and keeps it when it is a public page. */
export async function drawAndStore(app, request, env, ctx, { mainHost, buildId }) {
  const url = new URL(request.url);
  const key = storeKey(request, url, buildId);
  const now = Date.now();
  const justWritten = key !== null && now - (written.get(key) || 0) < SAME_PAGE_MS;
  // Every place in the world where the page is asked for wants it made again. Once is enough.
  if (justWritten && request.headers.has(REFRESH_HEADER)) return new Response(null, { status: 204 });
  const write = key !== null && !justWritten && now > writingPausedUntil;
  if (write) {
    if (written.size > 1000) written.clear();
    written.set(key, now);
  }
  const response = await app.fetch(request, env, ctx);
  if (!key || !isStorable(response)) {
    if (write) written.delete(key);
    return response;
  }
  const headers = new Headers(response.headers);
  const body = /^text\/html/.test(headers.get("content-type"))
    ? encoder.encode(await withStylesInside(await response.text(), headers, url, env))
    : new Uint8Array(await response.arrayBuffer());
  const storedAt = response.headers.get("x-opennext-cache") === "STALE" ? Date.now() - KEEP_MS + OLD_COPY_MS : Date.now();
  if (write) {
    ctx.waitUntil(
      env.NEXT_INC_CACHE_KV.put(key, pack(headers, body, storedAt), { expirationTtl: 30 * 24 * 60 * 60 })
        .catch((error) => {
          writingPausedUntil = Date.now() + WRITE_PAUSE_MS;
          console.error("Page store: could not save", key, error?.message);
        }),
    );
  }
  return new Response(body, { status: 200, headers: finish(headers, url, mainHost) });
}

export function withPageStore(app, { mainHost, redirectHosts, buildId, draw }) {
  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      // Sent on to the shop's own address, or a picture: light work, done here.
      if (redirectHosts.includes(url.hostname) || url.pathname.startsWith("/_next/")) return app.fetch(request, env, ctx);

      const key = storeKey(request, url, buildId);
      if (!key) {
        const admin = /^\/admin(\/|$)/.test(url.pathname);
        // Without a sign-in cookie nobody is signed in, so there is no page to draw.
        if (admin && request.method === "GET" && !request.headers.has("rsc")
          && !/^\/admin\/(login|logout|auth|manifest\.webmanifest)(\/|$)/.test(url.pathname)
          && !isSignedIn(request)) {
          return new Response(null, {
            status: 307,
            headers: { location: new URL("/admin/login", url).href, "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" },
          });
        }
        return draw(request, env, admin || isSignedIn(request) ? "admin" : "pages");
      }

      let stored = null;
      let changedAt = 0;
      try {
        const [buffer, saved] = await Promise.all([env.NEXT_INC_CACHE_KV.get(key, "arrayBuffer"), savedAt(env.NEXT_TAG_CACHE_KV)]);
        changedAt = saved;
        if (buffer) stored = unpack(buffer);
      } catch (error) {
        console.error("Page store: could not read", key, error?.message);
      }
      if (!stored) return draw(request, env, "pages");

      const now = Date.now();
      const current = now - stored.storedAt < KEEP_MS && (changedAt === 0 || stored.storedAt > changedAt + SETTLE_MS);
      if (!current && now > changedAt + SETTLE_MS && now - (refreshing.get(key) || 0) > RETRY_MS) {
        if (refreshing.size > 500) refreshing.clear();
        refreshing.set(key, now);
        const again = new Request(request.url, { headers: request.headers, redirect: "manual" });
        again.headers.set(REFRESH_HEADER, "1");
        ctx.waitUntil(
          draw(again, env, "pages")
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
