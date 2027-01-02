import { chromium } from "playwright";
const browser = await chromium.launch();
const kinds = { both: 'disabled type="text/plain"', disabled: "disabled", type: 'type="text/plain"' };
for (const [name, words] of Object.entries(kinds)) for (const javaScriptEnabled of [false, true]) {
  const context = await browser.newContext({ javaScriptEnabled, serviceWorkers: "block" });
  const page = await context.newPage(); const asked = [], errors = [];
  page.on("request", (r) => { if (/\.css/.test(r.url())) asked.push(new URL(r.url()).pathname.split("/").pop()); });
  page.on("pageerror", (e) => errors.push(e.message.slice(0, 60)));
  await page.route(process.env.BASE_URL + "/", async (route) => { const r = await route.fetch(); await route.fulfill({ response: r, body: (await r.text()).replaceAll('<link disabled type="text/plain"', `<link ${words}`) }); });
  await page.goto(process.env.BASE_URL + "/", { waitUntil: "networkidle" });
  const first = asked.length;
  if (javaScriptEnabled) { await page.locator('a[href="/rates"]').first().click({ force: true }).catch(() => {}); await page.waitForTimeout(1500); }
  const look = javaScriptEnabled ? await page.evaluate(() => [location.pathname, getComputedStyle(document.querySelector("h1")).fontSize, document.querySelectorAll("style").length, document.querySelectorAll('link[rel="stylesheet"]').length].join(" ")) : "";
  console.log(`${name}, scripts ${javaScriptEnabled ? "on" : "off"}: ${first} style files asked for at first, ${asked.length - first} after moving on; ${look} ${errors.join("|")}`);
  await context.close();
}
await browser.close();
