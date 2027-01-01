import { chromium, devices } from "playwright";
const sites = { live: process.env.BEFORE, copy: process.env.AFTER };
const nets = { "4G": [150, 200_000], weak: [400, 50_000] };
const browser = await chromium.launch(); const rows = {};
const middle = (list) => list.sort((a, b) => a - b)[Math.floor(list.length / 2)];
async function one(site, net, path) {
  const context = await browser.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); const page = await context.newPage();
  await page.route(/googletagmanager|google-analytics|app\.netlify\.com|\/api\/analytics/, (r) => r.abort());
  await page.addInitScript(() => { window.__l = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); });
  const cdp = await context.newCDPSession(page); await cdp.send("Network.enable"); let bytes = 0; cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: nets[net][0], downloadThroughput: nets[net][1], uploadThroughput: nets[net][1] / 2 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 3 });
  await page.goto(sites[site] + path, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(1500);
  const r = await page.evaluate(() => ({ first: performance.getEntriesByName("first-contentful-paint")[0]?.startTime, largest: window.__l, ttfb: performance.getEntriesByType("navigation")[0].responseStart }));
  await context.close(); const key = `${path} ${net} ${site}`; (rows[key] ||= []).push({ ...r, bytes });
}
for (const site of Object.keys(sites)) for (const path of ["/", "/rates"]) await one(site, "4G", path);
for (const k in rows) delete rows[k];
for (let i = 0; i < 5; i += 1) for (const net of Object.keys(nets)) for (const path of ["/", "/rates"]) for (const site of i % 2 ? ["live", "copy"] : ["copy", "live"]) await one(site, net, path);
for (const key of Object.keys(rows).sort()) { const m = (f) => middle(rows[key].map((r) => r[f])).toFixed(0); console.log(`${key.padEnd(22)} answer ${m("ttfb")} ms, first paint ${m("first")} ms, largest ${m("largest")} ms, ${(m("bytes") / 1024).toFixed(0)} KB`); }
await browser.close();
