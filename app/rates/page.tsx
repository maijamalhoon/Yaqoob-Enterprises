import { landingMetadata } from "@/lib/service-seo";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BackLink } from "@/components/press/page-head";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { TrackedLink } from "@/components/tracked-link";
import { getContactSiteData, whatsappUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { DELIVERY_FEE, DELIVERY_SUMMARY } from "@/lib/delivery";
import { priceBounds, rateGroups, RATES_YEAR } from "@/lib/rate-list";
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
    { "@type": "ListItem", position: 2, name: `${RATES_YEAR} rate list`, item: SITE_URL + "/rates" },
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
      const { low, high } = priceBounds(item.price);
      return {
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: item.label },
        seller: { "@id": `${SITE_URL}/#business` },
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "PKR",
          ...(low === high ? { price: low } : { minPrice: low, maxPrice: high }),
        },
      };
    }),
  })),
};

export const metadata = landingMetadata({
  slug: "rates",
  title: `Printing & Photocopy Rates ${RATES_YEAR} Karachi`,
  description: "Check A4 print and photocopy prices, passport photo sets, scanning, lamination and binding rates at Yaqoob Enterprises in Akhtar Colony, Karachi.",
});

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
              <p>All prices for {RATES_YEAR}, in Pakistani rupees.</p>
            </div>
            <Link className="btn btn--key" href="/#rates-preview">Work out a total <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>

        <div className="band rate-sheet">
          <div className="wrap">
            <nav className="rate-index" aria-label="Browse rate categories">
              {rateNavigation.map(({ id, label }) => (
                <a key={id} href={"#" + id}>{label}</a>
              ))}
            </nav>
            {[rateGroups.slice(0, 2), rateGroups.slice(2)].map((groups) => (
              <div key={groups[0].id} className="rate-sheet__column">
                {groups.map((group) => (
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
              </div>
            ))}
            <p className="fine-print">* The price depends on how much of the page is in colour. Glossy or matte. Delivery is {DELIVERY_FEE} in {DELIVERY_SUMMARY}.</p>
          </div>
        </div>

        <div className="band band--desk ask">
          <div className="wrap">
            <div>
              <h2>Large order?</h2>
              <p>Ask for a bulk discount.</p>
            </div>
            <TrackedLink eventName="whatsapp_click" href={quoteLink} target="_blank" rel="noopener noreferrer" className="btn btn--key btn--big">
              Ask on WhatsApp
            </TrackedLink>
          </div>
        </div>
      </main>
      <StitchFooter settings={settings} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
