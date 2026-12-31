import test from "node:test";
import assert from "node:assert/strict";
import { SITE_ADDRESS, resolveSiteUrl } from "../lib/site-address.ts";

test("the site uses its own domain when nothing else is set", () => {
  assert.equal(SITE_ADDRESS, "https://yaqoobent.com");
  assert.equal(resolveSiteUrl(undefined), SITE_ADDRESS);
  assert.equal(resolveSiteUrl(""), SITE_ADDRESS);
});

test("a leftover setting with the old address gives the new one", () => {
  assert.equal(resolveSiteUrl("https://yaqoob-enterprises.vercel.app"), SITE_ADDRESS);
  assert.equal(resolveSiteUrl("https://Yaqoob-Enterprises.vercel.app/"), SITE_ADDRESS);
});

test("local and CI addresses are kept, without a trailing slash", () => {
  assert.equal(resolveSiteUrl("http://127.0.0.1:3000"), "http://127.0.0.1:3000");
  assert.equal(resolveSiteUrl("http://localhost:3000/"), "http://localhost:3000");
});
