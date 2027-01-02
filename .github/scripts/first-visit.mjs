// A customer's first visit, with nothing stored and one kind of file late or never coming.
// The page must show in its own design at once, and nothing on it may jump.
import { chromium, devices } from "playwright";

const base = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const paths = ["/", "/rates", "/services", "/contact", "/printing", "/photo-printing"];
const kinds = {
  styles: /\.css(\?|$)/,
  fonts: /\.woff2?(\?|$)/,
  scripts: /\.js(\?|$)/,
  pictures: /\/_next\/image|\/\.netlify\/images|\.(webp|png|jpe?g|svg)(\?|$)/,
  nothing: null,
};
const jobs = [];
for (const path of paths) for (const kind of Object.keys(kinds)) for (const how of kind === "nothing" ? ["slow"] : ["late", "never"]) for (const size of ["phone", "laptop"]) jobs.push({ path, kind, how, size });

const browser = await chromium.launch();
const faults = [];
let worst = 0;

async function visit({ path, kind, how, size }) {
  const context = await browser.newContext({ ...(size === "phone" ? devices["Pixel 7"] : { viewport: { width: 1366, height: 768 } }), serviceWorkers: "block" });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__moved = { sum: 0, what: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        window.__moved.sum += entry.value;
        if (entry.value > 0.005) window.__moved.what.push(`${entry.value.toFixed(3)} ${entry.sources.map(({ node }) => node?.className || node?.nodeName || "?").join(", ").slice(0, 120)}`);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  let held = 0;
  await page.route(/googletagmanager|google-analytics/, (route) => route.abort());
  if (kinds[kind]) await page.route(kinds[kind], async (route) => {
    held += 1;
    if (how === "never") return;
    await new Promise((done) => setTimeout(done, 2000));
    await route.continue().catch(() => {});
  });
  else {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 300, downloadThroughput: 90_000, uploadThroughput: 40_000 });
  }
  const name = `${path} ${size}, ${kind} ${how}`;
  try {
    await page.goto(base + path, { waitUntil: "commit" });
    await page.locator("h1").first().waitFor({ state: "visible", timeout: 8000 });
    const first = await page.evaluate(() => {
      const button = document.querySelector(".btn--key");
      const look = button && getComputedStyle(button);
      return { heading: parseFloat(getComputedStyle(document.querySelector("h1")).fontSize), button: look && `${look.backgroundColor} ${look.borderRadius}`, skip: document.querySelector(".press-skip")?.getBoundingClientRect().bottom ?? 0, wide: document.documentElement.scrollWidth - innerWidth };
    });
    if (first.heading < 28) faults.push(`${name}: the heading shows at ${first.heading}px, without the design`);
    if (first.button && /rgba\(0, 0, 0, 0\)/.test(first.button)) faults.push(`${name}: the button has no colour`);
    if (first.skip > 0) faults.push(`${name}: the hidden "skip" link shows`);
    if (first.wide > 1) faults.push(`${name}: wider than the screen by ${first.wide}px`);
    await page.waitForTimeout(how === "late" ? 3200 : how === "slow" ? 4000 : 1200);
    const moved = await page.evaluate(() => window.__moved);
    worst = Math.max(worst, moved.sum);
    if (moved.sum > 0.02) faults.push(`${name}: things moved by ${moved.sum.toFixed(3)} (${moved.what.join(" | ")})`);
    if (kind === "styles" && held) faults.push(`${name}: ${held} style files were still asked for`);
    if (process.env.PICTURES && how === "never" && kind !== "fonts") await page.screenshot({ path: `${process.env.PICTURES}/${path.slice(1) || "home"}-${size}-${kind}.png` });
  } catch (error) {
    faults.push(`${name}: ${String(error).split("\n")[0]}`);
  }
  await context.close();
}

await Promise.all(Array.from({ length: 6 }, async () => { while (jobs.length) await visit(jobs.shift()); }));
await browser.close();
console.log(`Most movement on one visit: ${worst.toFixed(3)} (Google calls up to 0.1 good).`);
if (faults.length) { console.error(`To put right:\n${faults.sort().join("\n")}`); process.exit(1); }
console.log("Every first visit shows the finished design at once.");
