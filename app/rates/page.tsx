import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BackLink } from "@/components/press/page-head";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { TrackedLink } from "@/components/tracked-link";
import { getContactSiteData, whatsappUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { rateGroups } from "@/lib/rate-list";
import { serializeJsonLd } from "@/lib/structured-data";

const rateNavigation = [
  { id: "black-and-white", label: "Black and white" },
  { id: "colour-printing", label: "Colour" },
  { id: "photos", label: "Photos" },
  { id: "lamination-and-binding", label: "Lamination and binding" },
  { id: "other-services", label: "Other" },
];

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "2026 rate list", item: SITE_URL + "/rates" },
  ],
};

const priceCatalog = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  "@id": `${SITE_URL}/rates#catalog`,
  name: "Printing and document service prices in Karachi",
  url: `${SITE_URL}/rates`,
  itemListElement: rateGroups.map((group) => ({
    "@type": "OfferCatalog",
    name: group.title,
    url: `${SITE_URL}/rates#${group.id}`,
    itemListElement: group.items.map((item) => {
      const [low, high] = item.price.replace("*", "").split("–").map(Number);
      return {
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: item.label },
        seller: { "@id": `${SITE_URL}/#business` },
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "PKR",
          ...(high === undefined ? { price: low } : { minPrice: low, maxPrice: high }),
        },
      };
    }),
  })),
};

export const metadata: Metadata = {
  title: "Printing & Photocopy Rates 2026 Karachi",
  description: "View 2026 prices for photocopy, printing, photos, lamination, binding and scanning at Yaqoob Enterprises, Akhtar Colony.",
  alternates: { canonical: SITE_URL + "/rates" },
  openGraph: {
    title: "2026 Rate List | Yaqoob Enterprises",
    description: "Printing, photocopy, colour prints, photos, binding and scanning prices in Karachi.",
    url: SITE_URL + "/rates",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "2026 Printing & Photocopy Rates | Yaqoob Enterprises",
    description: "Published rates for printing, photocopying, photos, lamination, binding and scanning in Akhtar Colony, Karachi.",
  },
};

export default async function RatesPage() {
  const { settings, hours } = await getContactSiteData();
  const quoteLink = whatsappUrl(
    settings.whatsapp_e164 || "+923492568864",
    "Hello " + settings.business_name + ", please confirm the price for: ",
  );

  return (
    <div className="press">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(priceCatalog) }} />
      <StitchHeader settings={settings} hours={hours} />
      <main id="main-content">
        <section className="band band--yellow page-head page-head--rates">
          <div className="wrap">
            <div className="page-head__copy">
              <BackLink />
              <h1>Printing &amp; photocopy rates</h1>
              <p>Our published 2026 prices, in Pakistani rupees.</p>
            </div>
            <Link className="btn btn--key" href="/#rates-preview">Estimate an order <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>

        <div className="band rate-sheet">
          <div className="wrap">
            <nav className="rate-index" aria-label="Browse rate categories">
              {rateNavigation.map(({ id, label }) => (
                <a key={id} href={"#" + id}>{label}</a>
              ))}
            </nav>
            {rateGroups.map((group) => (
              <section key={group.id} id={group.id} aria-labelledby={group.id + "-title"}>
                <h2 id={group.id + "-title"}>{group.title}</h2>
                <dl>
                  {group.items.map((item) => (
                    <div key={item.label}>
                      <dt>{item.label.replaceAll(" · ", ", ")}</dt>
                      <dd>Rs. {item.price}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <p className="fine-print">* Ranges depend on colour coverage and print quality. Photo paper is available in glossy and matte.</p>
          </div>
        </div>

        <div className="band band--desk ask">
          <div className="wrap">
            <div>
              <h2>Printing a lot?</h2>
              <p>Bulk discounts are available. Confirm final rates before work starts.</p>
            </div>
            <TrackedLink eventName="whatsapp_click" href={quoteLink} target="_blank" rel="noopener noreferrer" className="btn btn--key btn--big">
              Ask for a quote
            </TrackedLink>
          </div>
        </div>
      </main>
      <StitchFooter settings={settings} hours={hours} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
