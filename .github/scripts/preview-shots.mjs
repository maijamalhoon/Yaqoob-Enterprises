import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const laptop = { viewport: { width: 1366, height: 768 } };
const flat = { ...phone, deviceScaleFactor: 1 };
const small = { ...flat, viewport: { width: 320, height: 660 } };
const wide = { viewport: { width: 1440, height: 900 } };
const shots = [
  ["defence-view-laptop", "/printing-defence-view", laptop], ["defence-view-phone", "/printing-defence-view", phone],
  ["contact-laptop", "/contact", laptop], ["contact-tablet", "/contact", { viewport: { width: 1024, height: 768 } }], ["home-visit-phone", "/", flat, "#visit-shop"],
];
await mkdir("shots", { recursive: true });
const browser = await chromium.launch();
await Promise.all(shots.map(async ([name, path, options, target]) => {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.route(/googletagmanager|google-analytics|api\/analytics/, (route) => route.abort());
  await page.goto("http://127.0.0.1:3000" + path, { waitUntil: "load" });
  await page.addStyleTag({ content: "html{scroll-snap-type:none!important;scroll-behavior:auto!important}" });
  if (!target) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 500) { await page.evaluate((top) => window.scrollTo(0, top), y); await page.waitForTimeout(90); }
    await page.evaluate(() => window.scrollTo(0, 0));
  } else if (target !== "top") {
    await page.locator(target).evaluate((node) => node.scrollIntoView({ block: "start" }));
  }
  await page.waitForTimeout(700);
  await page.screenshot({ path: `shots/${name}.jpg`, type: "jpeg", quality: 78, fullPage: !target });
  await context.close();
}));
await browser.close();
