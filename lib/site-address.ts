/** The one address customers and search engines should see. */
export const SITE_ADDRESS = "https://yaqoobent.com";

/** Where the site lived before it had its own domain. Requests to it are sent on, see next.config.ts. */
export const OLD_SITE_HOST = "yaqoob-enterprises.vercel.app";

/**
 * NEXT_PUBLIC_SITE_URL is for local and CI builds. A host may still hold the old
 * address in that setting: it must not end up in canonical links or the sitemap.
 */
export function resolveSiteUrl(configured: string | undefined): string {
  if (!configured) return SITE_ADDRESS;
  if (new URL(configured).host.toLowerCase() === OLD_SITE_HOST) return SITE_ADDRESS;
  return configured.replace(/\/+$/, "");
}
