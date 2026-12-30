/** Google Business Profile identity and storefront location verified 5 December 2026. */
export const GOOGLE_BUSINESS_PROFILE_URL = "https://maps.app.goo.gl/fxKpDcfcnYVKojGv6";

export const SHOP_LOCATION = {
  latitude: 24.8384912,
  longitude: 67.0733328,
  postalCode: "75300",
  placeId: "ChIJwZuhuDI9sz4RbB_ZNpaIcgM",
} as const;

/** Landmarks people use to find the shop, as listed on its Google profile. */
export const SHOP_LANDMARK = "Next to Jumma Khan, near Jamia Masjid Muhammadi";

// Leave origin unspecified so Google Maps uses the customer's starting point.
export const SHOP_DIRECTIONS_URL = `https://www.google.com/maps/dir/?${new URLSearchParams({
  api: "1",
  destination: `${SHOP_LOCATION.latitude},${SHOP_LOCATION.longitude}`,
  destination_place_id: SHOP_LOCATION.placeId,
})}`;

export function whatsappUrl(number: string, message: string) {
  const normalized = number.replace(/[^0-9]/g, "");
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
