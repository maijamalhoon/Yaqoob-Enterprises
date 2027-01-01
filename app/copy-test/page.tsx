import { revalidatePath, unstable_cache, updateTag } from "next/cache";

/** Only for the test copy: shows that a saved change reaches visitors. Removed before the site goes live. */
export const revalidate = 3600;
export const metadata = { title: "Copy test", robots: { index: false } };

const stamp = unstable_cache(async () => new Date().toISOString(), ["copy-test"], { revalidate: 3600, tags: ["copy-test"] });

// The admin's save does the same two things after it has written to the database.
async function save() {
  "use server";
  updateTag("copy-test");
  revalidatePath("/", "layout");
}

export default async function CopyTest() {
  return <main style={{ padding: "8rem 1rem" }}><h1 id="stamp">{await stamp()}</h1><form action={save}><button id="save">Save</button></form></main>;
}
