// Runs against the test copy on Cloudflare itself. Reads only; signs nobody in and saves nothing.
const base = process.env.BASE_URL.replace(/\/$/, "");
const site = "https://yaqoobent.com";
const faults = [];
const check = (ok, message) => { if (!ok) faults.push(message); };
const get = async (path, headers = {}) => {
  const start = performance.now();
  const response = await fetch(base + path, { headers, redirect: "manual" });
  const body = await response.text();
  return { status: response.status, headers: response.headers, body, ms: performance.now() - start };
};

const xml = (await get("/sitemap.xml")).body;
const pages = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
check(pages.length >= 25 && pages.every((url) => url === site || url.startsWith(`${site}/`)), "sitemap address");
for (const url of pages) {
  const path = url.slice(site.length) || "/";
  const page = await get(path);
  check(page.status === 200, `${path} answered ${page.status}`);
  check(/noindex/.test(page.headers.get("x-robots-tag") || ""), `${path} could be listed by Google`);
  check(page.body.match(/<link rel="canonical" href="([^"]+)"/)?.[1]?.replace(/\/$/, "") === url.replace(/\/$/, ""), `${path} canonical`);
  check(!page.body.includes("yaqoob-enterprises.vercel.app"), `${path} names the old address`);
}
console.log(`${pages.length} pages answered, kept out of Google, and name ${site}.`);

const locked = await get("/admin/settings");
check(locked.status === 307 && locked.headers.get("location")?.endsWith("/admin/login"), "admin is not locked");
const forged = await get("/admin/settings", { cookie: "sb-ienwbrrzsutbispaiymi-auth-token=base64-bm90LWEtc2Vzc2lvbg" });
check([302, 303, 307].includes(forged.status) && /\/admin\/login/.test(forged.headers.get("location") || ""), `a made-up sign-in cookie got ${forged.status}`);
check((await get("/admin/history/export")).status !== 200, "backup without sign-in");
check((await get("/no-such-page")).status === 404, "missing page");
for (const path of ["/opengraph-image.jpg", "/icon.svg", "/robots.txt"]) check((await get(path)).status === 200, path);

// Steady work above 10 ms of computing, which a plain Worker on the free plan is stopped for.
const slow = {};
for (const [name, path, headers] of [["home", "/", {}], ["home, not stored", "/", { cookie: "sb-x-auth-token=x" }], ["sign-in page", "/admin/login", {}], ["admin behind sign-in", "/admin/settings", { cookie: "sb-ienwbrrzsutbispaiymi-auth-token=base64-bm90LWEtc2Vzc2lvbg" }]]) {
  const times = []; const answers = {};
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let i = 0; i < 40; i += 1) { const page = await get(path, headers); times.push(page.ms); answers[page.status] = (answers[page.status] || 0) + 1; }
  }));
  times.sort((a, b) => a - b);
  slow[name] = `${JSON.stringify(answers)} middle ${times[60].toFixed(0)} ms, slowest ${times[119].toFixed(0)} ms`;
  if (Object.keys(answers).some((status) => Number(status) >= 500)) faults.push(`${name}: ${JSON.stringify(answers)}`);
}
console.log(slow);
if (faults.length) { console.error(`To put right:\n${faults.join("\n")}`); process.exit(1); }
console.log("The copy on Cloudflare is in order.");
