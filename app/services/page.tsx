import { landingMetadata } from "@/lib/service-seo";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { ServicesCatalogView } from "@/components/services-catalog-view";
import { PublicDataNotice } from "@/components/public-data-notice";
import { getSiteData, whatsappUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { PRINT_PAGES, servicePath } from "@/lib/service-paths";
import { serializeJsonLd } from "@/lib/structured-data";

const title = "Services in Akhtar Colony, Karachi";
const description = "Find printing, passport photos, CV typing, document preparation and tickets in Akhtar Colony, Karachi. Check what to bring and request a quote.";
const url = `${SITE_URL}/services`;

export const metadata = landingMetadata({ slug: "services", title, description });

export default async function ServicesPage() {
  const { settings, hours, categories, isFallback } = await getSiteData();
  const directory = categories.map(({ slug, title, services }) => ({
    slug,
    title,
    items: slug === "printing-photos" ? PRINT_PAGES.map(({ href, title: name, words }) => ({
      slug: href.slice(1), title: name, summary: "", status: "active" as const, href, searchText: words,
    })) : (services ?? []).filter((item) => item.status !== "hidden").map((item) => ({
      slug: item.slug,
      title: item.title,
      summary: item.short_description,
      status: item.status,
      href: servicePath(slug, item.slug),
      searchText: [item.detailed_description, ...(item.requirements ?? [])].join(" "),
    })),
  })).filter((category) => category.items.length > 0);
  const items = directory.flatMap((category) => category.items);
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: url },
    ],
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${url}#directory`,
    mainEntityOfPage: {
      "@type": "CollectionPage",
      "@id": url,
      name: title,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
    },
    name: title,
    description,
    url,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      description: item.summary || undefined,
      url: `${SITE_URL}${item.href}`,
      item: { "@id": `${SITE_URL}${item.href}#service` },
    })),
  };

  return (
    <div className="press">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbs) }} />
      {!isFallback && items.length > 0 && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />}
      <StitchHeader settings={settings} hours={hours} />
      {isFallback && <PublicDataNotice />}
      <ServicesCatalogView
        categories={directory}
        isFallback={isFallback}
        whatsappLink={whatsappUrl(
          settings.whatsapp_e164 || settings.phone_e164,
          `Hello ${settings.business_name}, can you help me with a service enquiry?`,
        )}
      />
      <StitchFooter settings={settings} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
