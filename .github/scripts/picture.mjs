import { chromium, devices } from "playwright";
const browser = await chromium.launch();
for (let round = 0; round < 3; round += 1) for (const [name, site] of [["live", process.env.BEFORE], ["copy", process.env.AFTER]]) {
  const context = await browser.newContext({ ...devices["Pixel 7"], serviceWorkers: "block" }); const page = await context.newPage();
  await page.route(/googletagmanager|google-analytics|app\.netlify\.com|\/api\/analytics/, (r) => r.abort());
  const cdp = await context.newCDPSession(page); await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 100_000 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 3 });
  await page.goto(site, { waitUntil: "load" }); await page.waitForTimeout(1000);
  const list = await page.evaluate(() => [performance.getEntriesByType("navigation")[0], ...performance.getEntriesByType("resource")].filter((e) => e.startTime < 2500).map((e) => `${e.startTime.toFixed(0).padStart(5)} ${e.responseStart.toFixed(0).padStart(5)} ${e.responseEnd.toFixed(0).padStart(5)} ${(e.encodedBodySize / 1024).toFixed(0).padStart(4)} KB ${e.name.replace(location.origin, "").slice(-70)}`));
  if (round) console.log(`== ${name} ${round}\n${list.join("\n")}`);
  await context.close();
}
await browser.close();
