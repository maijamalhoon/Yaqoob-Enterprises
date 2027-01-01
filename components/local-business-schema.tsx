import { shopPageTitle } from "@/lib/service-seo";
import { SITE_URL } from "@/lib/env";
import { businessLocationLabel } from "@/lib/business-display";
import { getOpeningHoursSpecification } from "@/lib/business-hours";
import { shopPostalAddress } from "@/lib/business-schema";
import { priceBounds, rateGroups } from "@/lib/rate-list";
import { servicePath } from "@/lib/service-paths";
import { serializeJsonLd } from "@/lib/structured-data";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL, SHOP_LANDMARK, SHOP_LOCATION } from "@/lib/business-links";
import type { BusinessHour, BusinessSettings, CoverageArea, ServiceCategory } from "@/lib/types";

const socialProfiles = [
  "https://www.facebook.com/yaqoobenterprises1",
  "https://www.instagram.com/yaqoobenterprises1/",
];

export function LocalBusinessSchema({
  settings,
  hours,
  coverage,
  categories,
  imageUrl,
  isFallback = false,
}: {
  settings: BusinessSettings;
  hours: BusinessHour[];
  coverage: CoverageArea[];
  categories: ServiceCategory[];
  imageUrl: string;
  isFallback?: boolean;
}) {
  const openingHoursSpecification = getOpeningHoursSpecification(hours);

  const locationLabel = businessLocationLabel(settings.address);
  const prices = rateGroups.flatMap((group) => group.items).map((item) => priceBounds(item.price));
  const businessId = `${SITE_URL}/#business`;
  const sameAs = [GOOGLE_BUSINESS_PROFILE_URL, ...socialProfiles];
  const publicCategories = categories
    .filter((category) => category.is_active)
    .map((category) => ({
      ...category,
      services: (category.services || []).filter((service) => service.status === "active" || service.status === "appointment_only"),
    }))
    .filter((category) => category.services.length > 0);

  const serviceCatalog = !isFallback && publicCategories.length > 0
    ? {
        "@type": "OfferCatalog",
        name: `${settings.business_name} services`,
        itemListElement: publicCategories.map((category) => ({
          "@type": "OfferCatalog",
          name: category.title,
          url: `${SITE_URL}/services/${category.slug}`,
          itemListElement: category.services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              "@id": `${SITE_URL}${servicePath(category.slug, service.slug)}#service`,
              name: service.title,
              description: service.short_description,
              url: `${SITE_URL}${servicePath(category.slug, service.slug)}`,
            },
          })),
        })),
      }
    : undefined;

  const businessData = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "Store"],
    "@id": businessId,
    name: settings.business_name,
    url: SITE_URL,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    logo: `${SITE_URL}/brand/logo-horizontal.svg`,
    mainEntityOfPage: { "@id": `${SITE_URL}/#homepage` },
    image: imageUrl.startsWith("http") ? imageUrl : `${SITE_URL}${imageUrl}`,
    telephone: settings.phone_e164,
    description: `Printing, photocopy, document scanning, passport size photos, lamination, binding and composing in ${locationLabel}.`,
    // Several Karachi businesses share this name, so say which one this is.
    disambiguatingDescription: `Print and photocopy shop in ${locationLabel}. ${SHOP_LANDMARK}.`,
    currenciesAccepted: "PKR",
    priceRange: `Rs. ${Math.min(...prices.map(({ low }) => low))}–${Math.max(...prices.map(({ high }) => high))}`,
    hasMap: SHOP_DIRECTIONS_URL,
    hasOfferCatalog: serviceCatalog,
    geo: {
      "@type": "GeoCoordinates",
      latitude: SHOP_LOCATION.latitude,
      longitude: SHOP_LOCATION.longitude,
    },
    address: shopPostalAddress(settings.address),
    areaServed: coverage.map((area) => ({ "@type": "Place", name: area.name })),
    openingHoursSpecification,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: settings.phone_e164,
      contactType: "customer service",
      availableLanguage: ["English", "Urdu"],
    },
  };

  const websiteData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: settings.business_name,
    // Google falls back to these when it doesn't show the name above. Keep the host last, in lowercase.
    alternateName: [`${settings.business_name} Karachi`, new URL(SITE_URL).host],
    url: SITE_URL,
    publisher: { "@id": businessId },
  };

  const homePage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/#homepage`,
    url: SITE_URL,
    name: shopPageTitle(settings),
    isPartOf: { "@id": websiteData["@id"] },
    mainEntity: { "@id": businessId },
    inLanguage: "en-PK",
    image: businessData.image,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homePage) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(businessData) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteData) }} />
    </>
  );
}
