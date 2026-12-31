// Prints what customers and Google read: titles, descriptions, links, WhatsApp texts, prices and delivery areas.
import { chromium } from "playwright";
const base = process.env.BASE_URL;
const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const faults = [];
await page.route(/googletagmanager\.com|google-analytics\.com|\/api\/analytics/, (route) => route.abort());
let requests = 0;
page.on("request", (request) => { if (request.url().startsWith(base) && !/_next\/static|\.(svg|woff2?|png|jpg|ico|webmanifest)/.test(request.url())) requests += 1; });
const links = new Map();
const texts = new Map();
for (const path of [...paths, "/nadra-esahulat"]) {
  requests = 0;
  const response = await page.goto(base + path, { waitUntil: "networkidle" });
  const info = await page.evaluate(() => ({
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content || "",
    h1: [...document.querySelectorAll("h1")].map((node) => node.innerText.replace(/\s+/g, " ")).join(" / "),
    links: [...document.querySelectorAll("a[href]")].map((node) => node.href),
    wide: document.documentElement.scrollWidth - innerWidth,
    noAlt: [...document.images].filter((image) => !image.hasAttribute("alt")).length,
    delivery: [...new Set((document.body.innerText.match(/[^\n.]*(?:Rs\. ?300|PECHS|Mehmoodabad|KDA|SMCHS|Karsaz|Stadium Road|Dhoraji|KAMCHS)[^\n.]*/g) || []).map((line) => line.trim()))],
  }));
  console.log(`PAGE ${response.status()} ${path} [${requests} requests]${info.wide > 0 ? ` WIDE ${info.wide}` : ""}${info.noAlt ? ` NOALT ${info.noAlt}` : ""}\n  T(${info.title.length}) ${info.title}\n  D(${info.description.length}) ${info.description}\n  H ${info.h1}`);
  if (response.status() !== 200 || info.wide > 0 || info.noAlt || !info.title || !info.description || info.title.length > 65 || info.description.length > 160) faults.push(path);
  // Printed as text so that they can be looked at from the log. Public pages only.
  if (["/", "/rates", "/contact", "/photo-printing"].includes(path)) {
    const picture = await page.screenshot({ fullPage: true, type: "jpeg", quality: 45, scale: "css" });
    console.log(`PICTURE ${path} ${picture.toString("base64")}`);
  }
  for (const href of info.links) links.set(href.split("#")[0], path);
  for (const line of info.delivery) texts.set(line, path);
}
console.log("DELIVERY\n" + [...texts].map(([line, path]) => `  ${path}: ${line.slice(0, 220)}`).join("\n"));
const all = [...links.keys()];
console.log("WHATSAPP\n" + [...new Set(all.filter((href) => href.includes("wa.me")).map((href) => decodeURIComponent(href)))].map((href) => `  ${href.replace(/\n/g, " | ").slice(0, 260)}`).join("\n"));
console.log("OTHER SITES\n" + all.filter((href) => !href.startsWith(base) && !href.includes("wa.me")).map((href) => `  ${href.slice(0, 200)}`).join("\n"));
for (const href of all.filter((item) => item.startsWith(base))) {
  const { status } = await fetch(href, { redirect: "manual" });
  if (status !== 200) { console.log(`LINK ${status} ${href} on ${links.get(href)}`); faults.push(href); }
}
await browser.close();
if (faults.length) { console.error("To put right: " + faults.join(", ")); process.exit(1); }
console.log("Every page, link, title and description is in order.");
