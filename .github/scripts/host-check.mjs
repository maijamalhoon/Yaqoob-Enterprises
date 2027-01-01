// Reads the test copy as a visitor does. Saves nothing in the shop's data.
import { chromium, devices } from "playwright";
import { gunzipSync, brotliDecompressSync } from "node:zlib";
import { request as https } from "node:https";
const base = process.env.BASE_URL;
const faults = []; const check = (ok, words) => { console.log(`${ok ? "ok  " : "BAD "} ${words}`); if (!ok) faults.push(words); };
const raw = (path, headers = {}) => new Promise((done, fail) => { const start = performance.now(); https(new URL(path, base), { headers }, (r) => { const first = performance.now() - start; const parts = []; r.on("data", (p) => parts.push(p)); r.on("end", () => done({ status: r.statusCode, headers: r.headers, body: Buffer.concat(parts), first, all: performance.now() - start })); }).on("error", fail).end(); });

const where = JSON.parse((await raw("/api/where")).body); console.log(JSON.stringify(where));
check(where.place.country, `country known: ${where.place.country}, city: ${where.place.city}`); check(where.ip, "visitor's own address known"); check(where.env.deployment === "preview", "the copy knows it is a copy");

for (const path of ["/", "/rates", "/printing", "/admin/login"]) for (const kind of ["br", "gzip"]) {
  const r = await raw(path, { "accept-encoding": kind });
  const text = r.headers["content-encoding"] === "br" ? brotliDecompressSync(r.body) : r.headers["content-encoding"] === "gzip" ? gunzipSync(r.body) : r.body;
  check(r.status === 200 && r.headers["content-encoding"] === kind, `${path} ${kind}: ${r.status}, ${(r.body.length / 1024).toFixed(0)} KB sent of ${(text.length / 1024).toFixed(0)} KB, first byte ${r.first.toFixed(0)} ms, ${r.headers["cache-status"]}`);
  check(/noindex/.test(r.headers["x-robots-tag"] || ""), `${path} closed to Google`);
}
const home = await raw("/"); console.log(home.headers);
for (const name of ["content-security-policy", "strict-transport-security", "x-content-type-options", "referrer-policy", "permissions-policy"]) check(home.headers[name], `${name} is there`);
for (const [from, to] of [["/privacy-policy", "/privacy"], ["/services/printing-photos/photocopy-scanning", "/photocopying"], ["/services/typing-online/cv-preparation", "/services/typing-online/urdu-english-typing"], ["/services/biometric/x", "/nadra-esahulat"], ["/opengraph-image", "/opengraph-image.jpg"]]) { const r = await raw(from); check([301, 302, 307, 308].includes(r.status) && (r.headers.location || "").endsWith(to), `${from} goes to ${r.headers.location} with ${r.status}`); }

const page = home.body.toString(); const pictures = [...new Set([...page.matchAll(/(?:src|srcSet|imageSrcSet|href)="([^"]*(?:_next\/image|\.netlify\/images)[^"]*)"/g)].flatMap((m) => m[1].replaceAll("&amp;", "&").split(", ").map((s) => s.split(" ")[0])))];
console.log(`${pictures.length} picture addresses on the home page`);
for (const url of pictures.filter((_, i) => i % 4 === 0).slice(0, 8)) { const r = await raw(url, { accept: "image/avif,image/webp,*/*" }); check(r.status === 200 && /image/.test(r.headers["content-type"]), `picture ${r.status} ${r.headers["content-type"]} ${(r.body.length / 1024).toFixed(0)} KB ${r.all.toFixed(0)} ms ${url.slice(0, 90)}`); }

for (const size of [900, 4000]) { const r = await fetch(`${base}/api/where`, { method: "POST", body: new Uint8Array(size * 1024) }); const text = await r.text(); check(r.status === 200 && text.includes(String(size * 1024)), `sending ${size} KB: ${r.status} ${text.slice(0, 80)}`); }
for (const size of [6, 15, 25]) { try { const r = await raw(`/api/where?mb=${size}`); const whole = r.body.length === size * 1048576; console.log(`${whole ? "ok  " : "NOTE"} a download of ${size} MB: ${r.status}, ${(r.body.length / 1048576).toFixed(1)} MB came, ${r.all.toFixed(0)} ms`); if (size === 6 && !whole) faults.push("6 MB download"); } catch (e) { console.log(`NOTE a download of ${size} MB broke: ${e.message}`); } }
const post = await fetch(`${base}/api/analytics`, { method: "POST", headers: { "content-type": "application/json", origin: base }, body: "{}" }); console.log(`an empty visit got ${post.status} ${(await post.text()).slice(0, 120)}`);

const browser = await chromium.launch(); const context = await browser.newContext(devices["Pixel 7"]); const tab = await context.newPage();
const stamp = async () => (await raw("/copy-test", { "accept-encoding": "identity" })).body.toString().match(/id="stamp">([^<]+)/)?.[1];
const before = [await stamp(), await stamp(), await stamp()]; check(new Set(before).size === 1, `the page is kept between visits: ${before.join(" ")}`);
await tab.goto(`${base}/copy-test`); await tab.click("#save"); const clicked = Date.now(); let after; do { after = await stamp(); } while (after === before[2] && Date.now() - clicked < 20000);
check(after && after !== before[2], `after Save a visitor sees the new page in ${((Date.now() - clicked) / 1000).toFixed(1)} s: ${after}`);
let old = 0; for (let i = 0; i < 20; i += 1) if ((await stamp()) !== after) old += 1; check(old === 0, `of 20 more visits ${old} got an old page`);
const again = await raw("/"); check(again.status === 200, `home after Save: ${again.status}, ${again.headers["cache-status"]}`);

for (const path of ["/", "/rates"]) { const errors = []; const t = await context.newPage(); t.on("pageerror", (e) => errors.push(e.message)); t.on("console", (m) => m.type() === "error" && errors.push(m.text())); t.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`)); await t.goto(base + path, { waitUntil: "networkidle" }); await t.evaluate(() => scrollTo(0, document.body.scrollHeight)); await t.waitForTimeout(1500); check(!errors.length, `${path} without errors ${errors.slice(0, 4).join(" | ")}`); }
await browser.close();
console.log(faults.length ? `\nTo put right:\n${faults.join("\n")}` : "\nAll in order."); process.exit(faults.length ? 1 : 0);
