import { businessCity, businessStreetAddress } from "@/lib/business-display";
import { SHOP_LOCATION } from "@/lib/business-links";

/** One postal address for every page, so search engines always read the same place. */
export function shopPostalAddress(address: string) {
  return {
    "@type": "PostalAddress",
    streetAddress: businessStreetAddress(address),
    addressLocality: businessCity(address),
    addressRegion: "Sindh",
    postalCode: SHOP_LOCATION.postalCode,
    addressCountry: "PK",
  };
}
