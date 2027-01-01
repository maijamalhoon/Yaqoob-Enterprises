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

/** Every print page. The catalogue holds only two printing entries, so the directory lists these instead. */
export const PRINT_PAGES: { href: string; title: string; words: string }[] = [
  { href: "/printing", title: "Document printing", words: "print a4 a3 pdf word black white b&w legal" },
  { href: "/photocopying", title: "Photocopy", words: "photostat copies xerox cnic book" },
  { href: "/color-printing", title: "Colour printing", words: "color glossy photo paper sticker a3" },
  { href: "/photo-printing", title: "Passport photos", words: "passport size pictures id photo 4r" },
  { href: "/document-scanning", title: "Document scanning", words: "scan pdf jpg email compress" },
  { href: "/lamination-binding", title: "Lamination and binding", words: "laminate tape spiral bind" },
  { href: "/notes-printing", title: "Notes and exam papers", words: "assignments thesis school college university composing" },
  { href: "/bulk-printing", title: "Bulk printing", words: "large order discount schools offices" },
  { href: "/office-printing", title: "Office printing", words: "letterhead contracts reports legal" },
];
