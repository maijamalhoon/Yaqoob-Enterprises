// A save was just marked in the test copy's own storage. Every page must be made again, by itself, within minutes.
const base = process.env.BASE_URL.replace(/\/$/, "");
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const waiting = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname));
const total = waiting.size;
const start = Date.now();
const seen = {};
let refreshed = 0;
while (waiting.size && Date.now() - start < 6 * 60_000) {
  for (const path of [...waiting]) {
    const page = await fetch(base + path);
    const body = await page.text();
    if (page.status !== 200 || !body.includes("</html>")) { console.error(`${path} broke: ${page.status}`); process.exitCode = 1; }
    const state = page.headers.get("x-page-store") || "first";
    seen[state] = (seen[state] || 0) + 1;
    if (state === "refreshing") refreshed += 1;
    if (state === "ready" && Date.now() - start > 100_000) waiting.delete(path);
  }
  await new Promise((resolve) => setTimeout(resolve, 8_000));
}
console.log(`${total - waiting.size} of ${total} pages made again after ${Math.round((Date.now() - start) / 1000)} s; answers: ${JSON.stringify(seen)}, ${refreshed} times the old page while the new one was made.`);
if (waiting.size) { console.error(`Still old: ${[...waiting].join(", ")}`); process.exitCode = 1; }
