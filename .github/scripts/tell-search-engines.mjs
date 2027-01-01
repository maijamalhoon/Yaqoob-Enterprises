// Tells Bing and the search engines that share its list that the shop's pages changed (indexnow.org).
// The key is public by design: it proves that the sender can put a file on the shop's address.
const site = "https://yaqoobent.com";
const key = "a4b5620858774ca2e008f93ca117da1b";

const proof = await fetch(`${site}/${key}.txt`);
if (!proof.ok || (await proof.text()).trim() !== key) {
  console.log("The new version is not live yet, so there is nothing to tell.");
  process.exit(0);
}
const xml = await (await fetch(`${site}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const answer = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${key}.txt`, urlList }),
});
console.log(`${urlList.length} pages sent. IndexNow answered ${answer.status}.`);
if (answer.status >= 400) process.exit(1);
