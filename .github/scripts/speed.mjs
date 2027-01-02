import { chromium, devices } from "playwright";
const nets = { "4G": [150, 200_000], weak: [400, 50_000] };
const browser = await chromium.launch();
for (const path of ["/", "/rates"]) for (const [net, [latency, down]] of Object.entries(nets)) for (const who of ["BEFORE", "AFTER"]) {
  const runs = [];
  for (let i = 0; i < 3; i += 1) {
    const context = await browser.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" });
    const page = await context.newPage();
    await page.route(/googletagmanager|google-analytics|api\/analytics/, (route) => route.abort());
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency, downloadThroughput: down, uploadThroughput: 40_000 });
    await page.addInitScript(() => { window.__l = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true }); });
    await page.goto(process.env[who] + path, { waitUntil: "load", timeout: 60_000 });
    await page.waitForTimeout(500);
    runs.push(await page.evaluate(() => [performance.getEntriesByName("first-contentful-paint")[0]?.startTime, window.__l].map(Math.round)));
    await context.close();
  }
  const mid = (k) => runs.map((r) => r[k]).sort((x, y) => x - y)[1];
  console.log(`${path} ${net} ${who}: first paint ${mid(0)} ms, largest ${mid(1)} ms`);
}
await browser.close();
