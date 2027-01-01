import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
const site = "https://shop.test";

/** Runs public/sw.js with a pretend network and a pretend store. */
function start(network) {
  const stores = new Map();
  const listeners = {};
  const open = (name) => {
    if (!stores.has(name)) stores.set(name, new Map());
    const store = stores.get(name);
    const id = (key) => (typeof key === "string" ? key : key.url);
    return {
      put: async (key, response) => void store.set(id(key), response),
      delete: async (key) => store.delete(id(key)),
      keys: async () => [...store.keys()],
      match: async (key) => store.get(id(key))?.clone(),
    };
  };
  let asked = 0;
  const context = vm.createContext({
    self: { addEventListener: (name, run) => { listeners[name] = run; }, location: { origin: site } },
    caches: { open: async (name) => open(name), match: async (key, { cacheName }) => open(cacheName).match(key) },
    fetch: async (request, options) => network(asked += 1, request, options),
    // Waiting takes no time here.
    setTimeout: (run, ms) => setTimeout(run, ms / 100),
    Response, URL, Promise, Error,
  });
  vm.runInContext(source, context);
  return {
    asked: () => asked,
    async visit(path, { method = "GET", mode = "navigate" } = {}) {
      let answer = null;
      const later = [];
      listeners.fetch({
        request: { url: site + path, method, mode, headers: new Headers() },
        respondWith: (promise) => { answer = promise; },
        waitUntil: (promise) => later.push(promise),
      });
      const response = await answer;
      await Promise.all(later);
      return response;
    },
  };
}

const page = (words) => {
  const response = new Response(words, { headers: { "cache-control": "public, max-age=0, must-revalidate" } });
  Object.defineProperty(response, "type", { value: "basic" });
  return response;
};
const dropped = () => { throw new TypeError("Failed to fetch"); };

test("a dropped connection is tried again", async () => {
  const site = start((time) => (time < 3 ? dropped() : page("rates")));
  assert.equal(await (await site.visit("/rates")).text(), "rates");
  assert.equal(site.asked(), 3);
});

test("later tries do not queue behind a connection that hangs", async () => {
  const site = start((time, request, options) => {
    if (time === 1) return new Promise(() => {});
    assert.equal(options?.cache, "no-store");
    return page("rates");
  });
  assert.equal(await (await site.visit("/rates")).text(), "rates");
});

test("with no network, the last copy is shown, and other pages say so plainly", async () => {
  let up = true;
  const site = start(() => (up ? page("Rs. 15") : dropped()));
  await site.visit("/rates");
  up = false;
  assert.equal(await (await site.visit("/rates")).text(), "Rs. 15");
  const unseen = await site.visit("/contact");
  assert.equal(unseen.status, 503);
  assert.match(await unseen.text(), /No internet connection/);
});

test("the network always comes before the stored copy", async () => {
  const site = start((time, request, options) => {
    assert.equal(options?.cache, "no-cache", "the browser's own older copy may not be used");
    return page(`price ${time}`);
  });
  await site.visit("/rates");
  assert.equal(await (await site.visit("/rates")).text(), "price 2");
});

test("the admin, forms and other addresses are left alone", async () => {
  const site = start(() => page("x"));
  assert.equal(await site.visit("/admin/auth/callback?code=1"), null);
  assert.equal(await site.visit("/api/analytics", { method: "POST" }), null);
  assert.equal(site.asked(), 0);
});
