// Runs against a production build with no NEXT_PUBLIC_SITE_URL, as on the live host.
import { request } from "node:http";
import { OLD_SITE_HOST, SITE_ADDRESS } from "../../lib/site-address.ts";

const port = Number(process.env.PORT || 3000);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function get(path, host = "127.0.0.1") {
  return new Promise((resolve, reject) => {
    request({ host: "127.0.0.1", port, path, headers: { host } }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { body += chunk; });
      response.on("end", () => resolve({ status: response.statusCode, location: response.headers.location, body }));
    }).on("error", reject).end();
  });
}

const sitemap = await get("/sitemap.xml");
const locations = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert(locations.length >= 25, `Expected the whole sitemap; found ${locations.length} pages.`);
assert(locations.every((url) => url === SITE_ADDRESS || url.startsWith(`${SITE_ADDRESS}/`)), "The sitemap lists another address.");

const robots = await get("/robots.txt");
assert(robots.body.includes(`Sitemap: ${SITE_ADDRESS}/sitemap.xml`), "robots.txt points to another sitemap.");

for (const url of locations) {
  const path = url.slice(SITE_ADDRESS.length) || "/";
  const page = await get(path);
  assert(page.status === 200, `${path} returned ${page.status}.`);
  assert(!page.body.includes(OLD_SITE_HOST), `${path} still names the old address.`);
  const canonical = page.body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert(canonical?.replace(/\/$/, "") === url.replace(/\/$/, ""), `${path} has canonical ${canonical}.`);
  const shared = page.body.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  assert(!shared || shared.startsWith(`${SITE_ADDRESS}/`), `${path} shares a picture from ${shared}.`);
}

for (const host of [OLD_SITE_HOST, "www.yaqoobent.com"]) for (const path of ["/", "/rates", "/services/printing-photos?utm_source=google&utm_medium=organic", "/admin/login", "/sitemap.xml"]) {
  const old = await get(path, host);
  assert(old.status === 308, `${host}${path} returned ${old.status}, not a permanent redirect.`);
  assert(old.location && new URL(old.location).href === new URL(path, SITE_ADDRESS).href, `${host}${path} goes to ${old.location}.`);
}

const lookalike = await get("/rates", "yaqoob-enterprises-git-main.vercel.app");
assert(lookalike.status === 200, "Only the old live address should redirect, not test copies.");

console.log(`Site address check passed: ${locations.length} pages on ${SITE_ADDRESS}; the old address and www redirect with their path.`);
