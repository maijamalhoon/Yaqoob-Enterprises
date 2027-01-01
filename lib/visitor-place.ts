type NetlifyGlobal = {
  Netlify?: { context?: { geo?: { city?: string; country?: { code?: string } } } | null };
};

/** Country and city of a visitor, from whichever host answered: Netlify keeps them beside the request, Vercel in its headers. */
export function visitorPlace(headers: Headers) {
  const geo = (globalThis as NetlifyGlobal).Netlify?.context?.geo;
  return {
    country: geo?.country?.code ?? headers.get("x-vercel-ip-country"),
    city: geo?.city ?? headers.get("x-vercel-ip-city"),
  };
}
