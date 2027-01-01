// Compares every page of two running copies, picture by picture.
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
const [a, b] = [process.env.BEFORE, process.env.AFTER];
await mkdir("same-look", { recursive: true });
const xml = await (await fetch(`${b}/sitemap.xml`)).text();
const paths = [...new Set([...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname), "/admin/login", "/no-such-page", "/nadra-esahulat"])];
const browser = await chromium.launch();
const different = [];
const jobs = paths.flatMap((path) => [390, 1366].map((width) => ({ path, width })));
async function shot(context, url) {
  const page = await context.newPage();
  await page.route(/googletagmanager|google-analytics|\/api\/analytics/, (route) => route.abort());
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}" });
  await page.evaluate(async () => { document.querySelectorAll("img").forEach((i) => { i.loading = "eager"; }); await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const picture = await page.screenshot({ fullPage: true });
  return { page, picture };
}
await Promise.all(Array.from({ length: 8 }, async () => {
  while (jobs.length) {
    const { path, width } = jobs.shift();
    const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce", serviceWorkers: "block" });
    const [one, two] = [await shot(context, a + path), await shot(context, b + path)];
    if (!one.picture.equals(two.picture)) {
      const blank = await context.newPage();
      const pixels = await blank.evaluate(async ([x, y]) => {
        const load = async (data) => { const i = new Image(); i.src = `data:image/png;base64,${data}`; await i.decode(); return i; };
        const [p, q] = [await load(x), await load(y)];
        if (p.width !== q.width || p.height !== q.height) return `size ${p.width}x${p.height} against ${q.width}x${q.height}`;
        const read = (i) => { const c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
        const [s, t] = [read(p), read(q)];
        let n = 0, top = -1, most = 0, all = 0;
        for (let k = 0; k < s.length; k += 4) if (Math.abs(s[k] - t[k]) + Math.abs(s[k + 1] - t[k + 1]) + Math.abs(s[k + 2] - t[k + 2]) > 24) { n += 1; if (top < 0) top = Math.floor(k / 4 / p.width); const d = Math.max(Math.abs(s[k] - t[k]), Math.abs(s[k + 1] - t[k + 1]), Math.abs(s[k + 2] - t[k + 2])); most = Math.max(most, d); all += d; }
        return n ? `${n} pixels, first at ${top}px down, on average ${(all / n).toFixed(0)} of 255 apart, most ${most}` : "";
      }, [one.picture.toString("base64"), two.picture.toString("base64")]);
      if (pixels) {
        different.push(`${path} at ${width}px: ${pixels}`);
        const name = `${path.replaceAll("/", "_")}-${width}`;
        await writeFile(`same-look/${name}-before.png`, one.picture); await writeFile(`same-look/${name}-after.png`, two.picture);
      }
    }
    await context.close();
  }
}));
const c = await browser.newContext({ viewport: { width: 1366, height: 800 } }); for (const site of [a, b]) { const t = await c.newPage(); const got = []; t.on("response", async (r) => { if (/image\//.test(r.headers()["content-type"] || "") && /karachi|document-print|photocop/.test(r.url())) got.push(`${r.url().replace(site, "").slice(-60)} ${r.headers()["content-type"]} ${r.headers()["content-length"] || (await r.body()).length}`); }); await t.goto(site, { waitUntil: "networkidle" }); console.log(site, "\n  " + got.join("\n  ")); }
await browser.close();
console.log(`${paths.length} pages at two widths.`);
if (different.length) { console.log(`Different:\n${different.sort().join("\n")}`); process.exit(1); }
console.log("All look the same.");
