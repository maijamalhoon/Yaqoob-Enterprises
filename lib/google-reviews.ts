import { SHOP_LOCATION } from "@/lib/business-links";

/**
 * Real reviews from the shop's Google Business Profile, copied word for word.
 * To refresh: read the profile, then update rating, count and checkedOn together.
 * Never add a review that isn't on Google. Keep these out of the structured data,
 * because Google doesn't allow review markup for a business's reviews about itself.
 */
export const GOOGLE_RATING = { score: "5.0", count: 21, checkedOn: "December 2026" } as const;

export const GOOGLE_WRITE_REVIEW_URL =
  `https://search.google.com/local/writereview?placeid=${SHOP_LOCATION.placeId}`;

export const googleReviews: { name: string; text: string }[] = [
  {
    name: "Sidra Sarfraz",
    text: "Very good shop for tickets booking, printing, photocopy and stationery. All services are available at reasonable rates and the work is done quickly. Highly recommended.",
  },
  {
    name: "Ahaan Ali",
    text: "Had an amazing experience working with Yaqoob Enterprises! Their work ethics, quality of service, and customer support are exceptional. Everything was handled seamlessly and professionally. I’m very satisfied with their service and will definitely work with them again.",
  },
  { name: "Amna Bukhari", text: "10/10 Great services. Trustworthy and quick to respond." },
  { name: "Arsalan Malik", text: "Outstanding support on late hours" },
  { name: "Abdul Basit", text: "Great Service Quick and Fast Response" },
  { name: "Muhammad Hassan", text: "Services was good 10/10 satisfied" },
];
