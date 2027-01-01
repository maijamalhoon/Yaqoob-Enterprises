/**
 * Services that have a page of their own outside the catalogue. Both addresses used to be listed,
 * so two of our pages competed for the same search. The catalogue address is sent on, see next.config.ts.
 */
export const MAIN_SERVICE_PAGES: Readonly<Record<string, string>> = {
  "colour-black-white-printing": "/printing",
  "passport-size-photos": "/photo-printing",
};

/** The one address of a service, for links, the sitemap and structured data. */
export function servicePath(categorySlug: string, serviceSlug: string): string {
  return MAIN_SERVICE_PAGES[serviceSlug] ?? `/services/${categorySlug}/${serviceSlug}`;
}
