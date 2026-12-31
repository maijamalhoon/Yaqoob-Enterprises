import test from "node:test";
import assert from "node:assert/strict";
import { watchNotices } from "../cloudflare/notice-watch.mjs";
import { SAVED_AT_KEY } from "../cloudflare/page-store.mjs";

function setup() {
  const data = new Map();
  const state = { ids: ["a"], status: 200 };
  const env = { NEXT_TAG_CACHE_KV: { get: async (key) => data.get(key) ?? null, put: async (key, value) => { data.set(key, value); } } };
  const look = () => watchNotices(env, { supabaseUrl: "https://db.example", supabaseKey: "k", buildId: "b1", fetcher: async () => Response.json(state.ids.map((id) => ({ id })), { status: state.status }) });
  return { data, state, look };
}

test("pages are made again only when a timed notice starts or ends", async () => {
  const { data, state, look } = setup();
  assert.equal(await look(), "first");
  assert.equal(await look(), "same");
  assert.equal(data.has(SAVED_AT_KEY), false);
  state.ids = [];
  assert.equal(await look(), "changed");
  assert.ok(Number(data.get(SAVED_AT_KEY)) > 0);
  assert.ok(data.has("b1/site-data") && data.has("b1/_N_T_/layout"));
  assert.equal(await look(), "same");
});

test("when the notices cannot be read nothing is changed", async () => {
  const { data, state, look } = setup();
  await look();
  state.status = 503;
  await assert.rejects(look);
  assert.equal(data.get("notices-shown"), "a");
  assert.equal(data.has(SAVED_AT_KEY), false);
});
