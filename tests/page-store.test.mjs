import test from "node:test";
import assert from "node:assert/strict";
import { SAVED_AT_KEY, drawAndStore, resetMemory, storeKey, withPageStore } from "../cloudflare/page-store.mjs";

function setup({ body = "v1", headers = {}, status = 200 } = {}) {
  resetMemory();
  const data = new Map();
  const kv = {
    async get(key, type) { const value = data.get(key); return value === undefined ? null : type === "arrayBuffer" ? value.slice().buffer : String(value); },
    async put(key, value) { state.writes += 1; if (state.full) throw new Error("free usage limit"); data.set(key, value); },
  };
  const state = { body, writes: 0, full: false, calls: 0, waiting: [], fail: false };
  const app = { async fetch() {
    state.calls += 1;
    if (state.fail) return new Response("Worker exceeded resource limits", { status: 503 });
    return new Response(state.body, { status, headers: { "content-type": "text/html", "cache-control": "s-maxage=3600, stale-while-revalidate=1", "x-nextjs-prerender": "1", etag: `"${state.body}"`, "x-robots-tag": "noindex, nofollow", ...headers } });
  } };
  const site = { mainHost: "yaqoobent.com", buildId: "b1" };
  const ctx = { waitUntil: (promise) => state.waiting.push(promise) };
  const ASSETS = { async fetch(request) {
    const file = state.files?.[new URL(request.url).pathname];
    return new Response(file ?? "Not found", { status: file === undefined ? 404 : 200 });
  } };
  const env = { NEXT_INC_CACHE_KV: kv, NEXT_TAG_CACHE_KV: kv, ASSETS };
  state.makers = [];
  const draw = (request, _env, maker) => { state.makers.push(maker); return drawAndStore(app, request, env, ctx, site); };
  const worker = withPageStore(app, { ...site, redirectHosts: ["www.yaqoobent.com"], draw });
  const settle = async () => { while (state.waiting.length) await state.waiting.shift(); };
  const visit = async (url, init) => { const response = await worker.fetch(new Request(url, init), env, ctx); const text = await response.text(); await settle(); return { status: response.status, headers: response.headers, text }; };
  return { data, state, visit };
}
const HOME = "https://yaqoobent.com/";

test("the second visitor gets the stored page without the app running", async () => {
  const { state, visit } = setup();
  assert.equal((await visit(HOME)).text, "v1");
  const second = await visit(`${HOME}?utm_source=google`);
  assert.equal(second.text, "v1");
  assert.equal(second.headers.get("x-page-store"), "ready");
  assert.equal(second.headers.get("cache-control"), "public, max-age=0, must-revalidate");
  assert.equal(state.calls, 1);
});

test("only the shop's own address may be listed by Google", async () => {
  const { visit } = setup();
  assert.equal((await visit("https://test.workers.dev/")).headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal((await visit(HOME)).headers.get("x-robots-tag"), null);
  assert.equal((await visit("https://test.workers.dev/")).headers.get("x-robots-tag"), "noindex, nofollow");
});

test("after an admin save the visitor still gets a page at once, and the next one is new", async () => {
  const { data, state, visit } = setup();
  await visit(HOME);
  data.set(SAVED_AT_KEY, Date.now());
  resetMemory();
  state.body = "v2";
  await visit(HOME);
  assert.equal(state.calls, 1, "waits until the save has reached every place");
  const clock = Date.now;
  Date.now = () => clock() + 100_000;
  try {
    const first = await visit(HOME);
    assert.equal(first.text, "v1");
    assert.equal(first.headers.get("x-page-store"), "refreshing");
    const second = await visit(HOME);
    assert.equal(second.text, "v2");
    assert.equal(second.headers.get("x-page-store"), "ready");
    assert.equal(state.calls, 2);
  } finally { Date.now = clock; }
});

test("a failed refresh leaves the stored page in place", async () => {
  const { state, visit } = setup();
  await visit(HOME);
  state.fail = true;
  const clock = Date.now;
  Date.now = () => clock() + 25 * 60 * 60 * 1000;
  try {
    for (let i = 0; i < 3; i += 1) { resetMemory(); const page = await visit(HOME); assert.equal(page.status, 200); assert.equal(page.text, "v1"); }
    assert.equal(state.calls, 4);
  } finally { Date.now = clock; }
});

test("page parts for moving between pages are kept apart from whole pages", async () => {
  const url = new URL(HOME);
  const whole = storeKey(new Request(url), url, "b1");
  const part = storeKey(new Request(url, { headers: { rsc: "1" } }), url, "b1");
  const tree = storeKey(new Request(url, { headers: { rsc: "1", "next-router-prefetch": "1", "next-router-segment-prefetch": "/_tree" } }), url, "b1");
  assert.equal(new Set([whole, part, tree]).size, 3);
});

test("admin, API, files, forms and odd requests are never stored", () => {
  for (const [path, init] of [["/admin"], ["/admin/login"], ["/api/analytics"], ["/_next/image"], ["/sitemap.xml"], ["/", { method: "POST" }], ["/", { headers: { "next-action": "x" } }], ["/", { headers: { rsc: "2" } }], ["/", { headers: { "x-prerender-revalidate": "x" } }], [`/${"a".repeat(600)}`]]) {
    const url = new URL(path, HOME);
    assert.equal(storeKey(new Request(url, init), url, "b1"), null, path);
  }
});

test("errors, cookies and pages drawn per visit are passed on but not stored", async () => {
  for (const options of [{ status: 404 }, { headers: { "set-cookie": "a=1" } }, { headers: { "cache-control": "private, no-cache, no-store, max-age=0" } }, { headers: { "content-type": "application/json" } }]) {
    const { state, visit } = setup(options);
    await visit(HOME); await visit(HOME);
    assert.equal(state.calls, 2);
  }
});

test("without a sign-in cookie admin pages go straight to the sign-in page", async () => {
  const { state, visit } = setup();
  const anonymous = await visit("https://yaqoobent.com/admin/gallery");
  assert.equal(anonymous.status, 307);
  assert.equal(anonymous.headers.get("location"), "https://yaqoobent.com/admin/login");
  assert.equal(state.calls, 0);
  await visit("https://yaqoobent.com/admin/gallery", { headers: { cookie: "a=1; sb-abc-auth-token.0=x" } });
  await visit("https://yaqoobent.com/admin/login");
  await visit("https://yaqoobent.com/admin/auth/callback?code=1");
  assert.equal(state.calls, 3);
});

test("a page made again after a save is stored too, though Next.js no longer calls it prerendered", async () => {
  const { state, visit } = setup({ headers: { "x-nextjs-prerender": "", "x-opennext-cache": "HIT" } });
  await visit(HOME); await visit(HOME);
  assert.equal(state.calls, 1);
});

test("a signed-in admin always sees the page as it is now", async () => {
  const { state, visit } = setup();
  await visit(HOME);
  state.body = "v2";
  assert.equal((await visit(HOME, { headers: { cookie: "sb-abc-auth-token=x" } })).text, "v2");
  assert.equal((await visit(HOME)).text, "v1");
});

test("www is left to the redirect", async () => {
  const { state, visit } = setup();
  await visit("https://www.yaqoobent.com/"); await visit("https://www.yaqoobent.com/");
  assert.equal(state.calls, 2);
});

test("an unchanged page answers 304", async () => {
  const { visit } = setup();
  await visit(HOME);
  assert.equal((await visit(HOME, { headers: { "if-none-match": '"v1"' } })).status, 304);
});

test("the admin and the public pages are drawn apart, pictures and redirects are not drawn at all", async () => {
  const { state, visit } = setup();
  await visit("https://yaqoobent.com/admin/login");
  await visit(HOME, { headers: { cookie: "sb-abc-auth-token=x" } });
  await visit(HOME, { method: "POST" });
  await visit(HOME);
  await visit("https://yaqoobent.com/_next/image?url=a");
  assert.deepEqual(state.makers, ["admin", "admin", "pages", "pages"]);
});

test("an old copy handed out by Next.js is replaced soon, not a day later", async () => {
  const { state, visit } = setup({ headers: { "x-opennext-cache": "STALE" } });
  await visit(HOME);
  assert.equal((await visit(HOME)).headers.get("x-page-store"), "ready");
  const clock = Date.now;
  Date.now = () => clock() + 11 * 60 * 1000;
  try { assert.equal((await visit(HOME)).headers.get("x-page-store"), "refreshing"); } finally { Date.now = clock; }
  assert.equal(state.calls, 2);
});

test("many visitors at once cost one write, also after a save", async () => {
  const { data, state, visit } = setup();
  await Promise.all(Array.from({ length: 20 }, () => visit(HOME)));
  assert.equal(state.writes, 1);
  data.set(SAVED_AT_KEY, Date.now());
  const clock = Date.now;
  Date.now = () => clock() + 100_000;
  try {
    for (let i = 0; i < 20; i += 1) { const seen = await visit(HOME); assert.equal(seen.status, 200); }
    assert.equal(state.writes, 2);
  } finally { Date.now = clock; }
});

test("when KV takes no more writes the site goes on answering and stops trying for a while", async () => {
  const { state, visit } = setup();
  state.full = true;
  for (let i = 0; i < 10; i += 1) { const page = await visit(`https://yaqoobent.com/page-${i}`); assert.equal(page.status, 200); assert.equal(page.text, "v1"); }
  assert.equal(state.writes, 1);
});

const STYLED = '<head><link rel="preload" href="/_next/static/chunks/a.css" as="style"/><link rel="stylesheet" href="/_next/static/chunks/a.css" data-precedence="next"/><link rel="stylesheet" href="/_next/static/chunks/b.css" data-precedence="next"/></head><script>"rel=\\"stylesheet\\" href=\\"/_next/static/chunks/a.css\\""</script>';
const link = '</_next/static/media/inter.woff2>; rel=preload; as="font", </_next/static/chunks/a.css>; rel=preload; as="style"';

test("a stored page carries its styles inside, in order, and asks for no style file", async () => {
  const { state, visit } = setup({ body: STYLED, headers: { etag: '"1"', link } });
  state.files = { "/_next/static/chunks/a.css": ".a{content:\"$&\";src:url(../media/x.woff2),url(data:font/woff2;base64,AA)}", "/_next/static/chunks/b.css": ".b{}" };
  for (let i = 0; i < 2; i += 1) {
    const page = await visit(HOME);
    assert.equal(page.text.split("<script>")[0], '<head><style>.a{content:"$&";src:url(/_next/static/chunks/../media/x.woff2),url(data:font/woff2;base64,AA)}</style><link disabled type="text/plain" rel="stylesheet" href="/_next/static/chunks/a.css" data-precedence="next"/><style>.b{}</style><link disabled type="text/plain" rel="stylesheet" href="/_next/static/chunks/b.css" data-precedence="next"/></head>');
    assert.equal(page.text.split("<script>")[1], STYLED.split("<script>")[1]);
    assert.equal(page.headers.get("link"), '</_next/static/media/inter.woff2>; rel=preload; as="font"');
    assert.equal(page.headers.get("etag"), '"1-styled"');
  }
  assert.equal((await visit(HOME, { headers: { "if-none-match": 'W/"1-styled"' } })).status, 304);
});

test("when a style file cannot be read the page goes out as Next.js made it", async () => {
  const { state, visit } = setup({ body: STYLED, headers: { etag: '"1"', link } });
  state.files = { "/_next/static/chunks/a.css": ".a{}" };
  const page = await visit(HOME);
  assert.equal(page.text, STYLED);
  assert.equal(page.headers.get("link"), link);
  assert.equal(page.headers.get("etag"), '"1"');
});
