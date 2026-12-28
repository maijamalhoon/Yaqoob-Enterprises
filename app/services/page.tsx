import type { Metadata } from "next";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { ServicesCatalogView } from "@/components/services-catalog-view";
import { PublicDataNotice } from "@/components/public-data-notice";
import { getSiteData, whatsappUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";

const title = "Services in Akhtar Colony, Karachi";
const description = "Browse printing, passport photos, CV typing, document preparation and ticket services at Yaqoob Enterprises in Akhtar Colony. Check requirements and get a quote.";
const url = `${SITE_URL}/services`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Yaqoob Enterprises`,
    description,
    url,
    locale: "en_PK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Yaqoob Enterprises`,
    description,
  },
};

export default async function ServicesPage() {
  const { settings, hours, categories, isFallback } = await getSiteData();
  const directory = categories.map(({ slug, title, icon_key, services }) => ({
    slug,
    title,
    iconKey: icon_key,
    items: (services ?? []).filter((item) => item.status !== "hidden").map((item) => ({
      slug: item.slug,
      title: item.title,
      summary: item.short_description,
      status: item.status,
      href: `/services/${slug}/${item.slug}`,
      searchText: [item.detailed_description, ...(item.requirements ?? [])].join(" "),
    })),
  })).filter((category) => category.items.length > 0);
  const items = directory.flatMap((category) => category.items);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    description,
    url,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.title,
      description: item.summary,
      url: `${SITE_URL}${item.href}`,
    })),
  };

  return (
    <div className="press">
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
      <StitchFooter settings={settings} hours={hours} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
