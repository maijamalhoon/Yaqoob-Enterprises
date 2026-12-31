// With the shop's address in it, "wrangler dev" pretends every request came to that address.
// The tests ask for several addresses themselves, so they use the same settings without it.
import { readFileSync, writeFileSync } from "node:fs";
const settings = readFileSync("wrangler.jsonc", "utf8");
const local = settings.replace(/ {2}"routes": \[[\s\S]*?\n {2}\],\n/, "");
if (local === settings) throw new Error("No address found to leave out");
writeFileSync("wrangler.local.jsonc", local);
