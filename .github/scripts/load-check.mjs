// Opens every page of the sitemap many times and counts anything that is not a normal answer.
const base = process.env.BASE_URL.replace(/\/$/, "");
const rounds = Number(process.env.ROUNDS || 20);
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
const pages = [...paths, "/admin/login", "/opengraph-image.jpg", "/robots.txt"];
const bad = new Map();
const times = [];
const queue = Array.from({ length: rounds }, () => pages).flat();
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let path = queue.pop(); path; path = queue.pop()) {
    const start = performance.now();
    const response = await fetch(`${base}${path}`, { redirect: "manual" });
    const body = await response.text();
    times.push(performance.now() - start);
    if (response.status !== 200 || /error code: 1102/i.test(body)) bad.set(`${response.status} ${path}`, (bad.get(`${response.status} ${path}`) || 0) + 1);
  }
}));
times.sort((a, b) => a - b);
console.log(`${times.length} visits to ${pages.length} pages; middle ${times[times.length >> 1].toFixed(0)} ms, slowest 5% over ${times[Math.floor(times.length * 0.95)].toFixed(0)} ms.`);
console.log(bad.size ? `Not normal: ${JSON.stringify([...bad])}` : "Every answer was normal.");
if (bad.size) process.exitCode = 1;
