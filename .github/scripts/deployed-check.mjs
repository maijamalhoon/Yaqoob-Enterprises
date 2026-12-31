// Runs against the test copy on Cloudflare itself. Reads only; signs nobody in and saves nothing.
const base = process.env.BASE_URL.replace(/\/$/, "");
const site = "https://yaqoobent.com";
const live = base === site;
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
  const hidden = /noindex/.test(page.headers.get("x-robots-tag") || "") || /<meta name="robots" content="[^"]*noindex/.test(page.body);
  check(hidden !== live, live ? `${path} is hidden from Google` : `${path} could be listed by Google`);
  check(page.body.match(/<link rel="canonical" href="([^"]+)"/)?.[1]?.replace(/\/$/, "") === url.replace(/\/$/, ""), `${path} canonical`);
  check(!page.body.includes("yaqoob-enterprises.vercel.app"), `${path} names the old address`);
}
console.log(`${pages.length} pages answered, ${live ? "open to Google" : "kept out of Google"}, and name ${site}.`);

// What the shop confirmed on 30 and 31 December 2026.
for (const [path, words] of [["/", ["SMCHS", "KAMCHS", "Karsaz", "Stadium Road", "Dhoraji", "Mehmoodabad", "KDA Scheme 1"]], ["/contact", ["SMCHS", "KAMCHS", "Karsaz", "Stadium Road", "Dhoraji", "DHA, all phases", "PECHS, all blocks", "Mehmoodabad", "KDA Scheme 1"]], ["/photo-printing", ["5 to 15 minutes", "Do you take the photo at the shop?", "Dhoraji"]], ["/printing", ["5 to 15 minutes", "Karsaz"]], ["/rates", ["Stadium Road"]]]) {
  const page = await get(path);
  for (const word of words) check(page.body.includes(word), `${path} does not say ${word}`);
}

if (live) {
  const robots = (await get("/robots.txt")).body;
  check(robots.includes(`Sitemap: ${site}/sitemap.xml`) && /User-Agent: \*\s+Allow: \//i.test(robots), `robots.txt says:\n${robots}`);
  const goes = async (from, to) => { const answer = await fetch(from, { redirect: "manual" }); check(answer.status === 308 && new URL(answer.headers.get("location") || "x:").href === new URL(to).href, `${from} answered ${answer.status} to ${answer.headers.get("location")}`); };
  await goes("http://yaqoobent.com/rates", `${site}/rates`);
  await goes("https://www.yaqoobent.com/rates?a=1", `${site}/rates?a=1`);
  const old = await fetch("https://yaqoob-enterprises.vercel.app/rates", { redirect: "manual" });
  if (old.status === 308) {
    for (const url of pages) await goes(url.replace(site, "https://yaqoob-enterprises.vercel.app"), url);
    await goes("https://yaqoob-enterprises.vercel.app/admin/login", `${site}/admin/login`);
    // Permanent for everyone who asks, with the question kept and one step only; nothing here reaches the shop's data.
    const host = "https://yaqoob-enterprises.vercel.app";
    const who = { visitor: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile Safari/604.1", google: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)", other: "axios/1.7" };
    for (const [name, agent] of Object.entries(who)) {
      for (const path of ["/", "/rates", "/printing", "/rates?utm_source=google&a=1", "/admin", "/admin/login", "/sitemap.xml", "/robots.txt"]) {
        const answer = await fetch(host + path, { redirect: "manual", headers: { "user-agent": agent } });
        const to = answer.headers.get("location");
        console.log(`${name}: ${path} ${answer.status} ${to}`);
        check(answer.status === 308 && to && new URL(to).href === site + path, `${name}: ${path} answered ${answer.status} to ${to}`);
      }
    }
    for (const path of ["/", "/rates?a=1", "/printing"]) {
      const next = await fetch(site + path, { redirect: "manual" });
      check(next.status === 200, `${path} answered ${next.status} after the step`);
    }
    const sent = await fetch(`${host}/api/analytics`, { method: "POST", redirect: "manual" });
    check(sent.status === 308 && sent.headers.get("location") === `${site}/api/analytics`, `a post to the old address got ${sent.status}`);
    console.log("The old address sends every page to the same page here.");
  } else {
    check(old.status === 200, "the old address must go on working");
    console.log("The old address still shows the old site.");
  }
}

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
