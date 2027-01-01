import { businessCity, businessStreetAddress } from "@/lib/business-display";
import { getOpeningHoursSpecification } from "@/lib/business-hours";
import { SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "@/lib/business-links";
import { SITE_URL } from "@/lib/env";
import type { BusinessHour, BusinessSettings } from "@/lib/types";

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

/** The shop as the provider of a service, tied to the full record on the homepage. */
export function shopProvider(settings: BusinessSettings, hours: BusinessHour[]) {
  return {
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    name: settings.business_name,
    telephone: settings.phone_e164 || "+923492568864",
    hasMap: SHOP_DIRECTIONS_URL,
    openingHoursSpecification: hours.length ? getOpeningHoursSpecification(hours) : undefined,
    address: shopPostalAddress(settings.address),
  };
}
