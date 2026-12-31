// Throwaway local database only. Shows how much computing each page costs in the Workers
// runtime, and that a notice with a set start time appears without anybody saving anything.
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const app = process.env.LOCAL_ADMIN_QA_URL;
const database = process.env.NEXT_PUBLIC_SUPABASE_URL;
for (const url of [app, database]) assert(["127.0.0.1", "localhost"].includes(new URL(url).hostname), "Local addresses only");
assert.equal(process.env.LOCAL_ADMIN_QA_ONLY, "1");
const service = createClient(database, process.env.LOCAL_SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const must = ({ data, error }) => { if (error) throw error; return data; };
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const email = `qa-weigh-${randomUUID().slice(0, 8)}@example.invalid`;
const password = `${randomBytes(24).toString("hex")}A!`;
const { user } = must(await service.auth.admin.createUser({ email, password, email_confirm: true }));
must(await service.from("admin_profiles").insert({ user_id: user.id, role: "owner", is_active: true, display_name: "Local QA Weigh" }).select());
const jar = new Map();
const login = createServerClient(database, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (list) => list.forEach(({ name, value }) => jar.set(name, value)) },
});
must(await login.auth.signInWithPassword({ email, password }));
await pause(200);
const cookie = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");

const workers = execSync("pgrep -x workerd").toString().trim().split("\n");
const ticks = () => workers.reduce((sum, pid) => { const parts = readFileSync(`/proc/${pid}/stat`, "utf8").split(") ")[1].split(" "); return sum + Number(parts[11]) + Number(parts[12]); }, 0);
async function weigh(path, headers = {}, visits = 60) {
  for (let i = 0; i < 5; i += 1) await (await fetch(app + path, { headers, redirect: "manual" })).arrayBuffer();
  const before = ticks();
  let status = 0;
  for (let i = 0; i < visits; i += 1) { const answer = await fetch(app + path, { headers, redirect: "manual" }); await answer.arrayBuffer(); status = answer.status; }
  return { status, ms: ((ticks() - before) * 10) / visits };
}
const empty = (await weigh("/icon.svg", {}, 200)).ms;
console.log(`Overhead of the test itself: ${empty.toFixed(1)} ms, already taken off below.`);
const show = async (path, headers) => { const { status, ms } = await weigh(path, headers); console.log(`${status} ${Math.max(0, ms - empty).toFixed(1).padStart(5)} ms  ${path}`); };
console.log("Visitors:");
for (const path of ["/", "/rates", "/photo-printing", "/services/tickets", "/admin/login"]) await show(path);
console.log("Signed-in admin:");
for (const path of ["/", "/admin", "/admin/analytics", "/admin/announcements", "/admin/coverage", "/admin/gallery", "/admin/history", "/admin/services", "/admin/settings"]) await show(path, { cookie });

const look = async () => { const answer = await fetch(`${app}/cdn-cgi/handler/scheduled`); assert.equal(answer.status, 200, await answer.text()); };
const home = async () => { const answer = await fetch(app); return { state: answer.headers.get("x-page-store"), text: await answer.text() }; };
const words = `Timed notice ${randomUUID().slice(0, 8)}`;
must(await service.from("announcements").insert({ title: words, message: words, is_active: true, starts_at: new Date(Date.now() + 15_000).toISOString() }).select());
await look();
assert(!(await home()).text.includes(words), "Too early");
await pause(16_000);
await look();
await pause(111_000);
let page = await home();
for (let i = 0; i < 10 && !page.text.includes(words); i += 1) { await pause(3_000); page = await home(); }
assert(page.text.includes(words), "The timed notice never appeared");
assert.equal((await home()).state, "ready");
console.log("PASS: a notice with a set start time appears by itself");
