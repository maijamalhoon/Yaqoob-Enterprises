import { chromium, devices } from "playwright";
const base = process.env.BASE_URL;
const browser = await chromium.launch(); const context = await browser.newContext(devices["Pixel 7"]); const tab = await context.newPage();
await tab.goto(`${base}/copy-test`, { waitUntil: "networkidle" });
console.log(await tab.evaluate(() => [...document.querySelectorAll("iframe, [id*=netlify], [data-netlify-deploy-id], script[src*=netlify], body > :not(script):not(main)")].map((e) => e.outerHTML.slice(0, 700) + "\n   " + getComputedStyle(e).cssText.length).join("\n\n")));
const html = await (await fetch(`${base}/copy-test`)).text(); console.log("IN THE PAGE:", html.match(/<[^>]*netlify[^>]*>/gi)?.join("\n").slice(0, 3000));
const stamp = async () => (await (await fetch(`${base}/copy-test`, { headers: { connection: "close" } })).text()).match(/id="stamp">([^<]+)/)?.[1];
for (let round = 0; round < 3; round += 1) {
  const before = await stamp(); await tab.goto(`${base}/copy-test`); await tab.click("#save"); const t0 = Date.now(); const line = [];
  for (let s = 0; s < 14; s += 1) { const got = await Promise.all(Array.from({ length: 12 }, stamp)); line.push(`${((Date.now() - t0) / 1000).toFixed(1)}s:${got.filter((g) => g === before).length}`); await new Promise((r) => setTimeout(r, 700)); }
  console.log(`round ${round + 1}, old pages out of 12: ${line.join("  ")}`);
}
await browser.close();
