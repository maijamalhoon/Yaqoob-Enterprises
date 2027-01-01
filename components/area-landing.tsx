import { AREA_PAGES, type AreaSlug } from "@/lib/area-pages";
import { businessLocationLabel } from "@/lib/business-display";
import { formatGroupedHours } from "@/lib/business-hours";
import { shopProvider } from "@/lib/business-schema";
import { getContactSiteData, whatsappUrl } from "@/lib/data";
import { DELIVERY_FEE, DELIVERY_RUPEES, SMALL_JOB_TIME } from "@/lib/delivery";
import { SITE_URL } from "@/lib/env";
import type { FaqItem } from "@/lib/faq-data";
import { pickRates, priceBounds } from "@/lib/rate-list";
import type { LandingService } from "@/lib/service-seo";
import { serializeJsonLd } from "@/lib/structured-data";
import { BrandIcon } from "./brand-icon";
import { FileCare } from "./file-care";
import { FaqList } from "./press/faq-list";
import { PageHead } from "./press/page-head";
import { PriceDesk } from "./press/price-desk";
import { StitchFloatingActions } from "./stitch-floating-actions";
import { StitchFooter } from "./stitch-footer";
import { StitchHeader } from "./stitch-header";
import { StitchVisitShop } from "./stitch-visit-shop";
import { TrackedLink } from "./tracked-link";

/** One part of an order: the rate it uses, how many, and how a customer would say it. */
type OrderLine = { rate: string; count: number; words: string };
export type AreaOrder = { title: string; lines: OrderLine[] };

interface AreaLandingProps {
  area: Omit<LandingService, "slug"> & { slug: AreaSlug };
  heading: string;
  /** Measured on the map from the shop, in a straight line. */
  distance: string;
  /** Ready orders and the calculator start with delivery in the total. Leave out where most people collect. */
  withDelivery?: boolean;
  ordersTitle: string;
  orders: AreaOrder[];
  rates: string[];
  faqs: FaqItem[];
}

const rupees = new Intl.NumberFormat("en-PK");

/** Totals come from the published rate list, so a new price changes them too. */
function priceOrder({ lines }: AreaOrder, withDelivery: boolean) {
  const parts = lines.map(({ rate, count, words }) => {
    const { low, high } = priceBounds(pickRates([rate])[0].price);
    if (low !== high) throw new Error(`"${rate}" has a price range, so it can't be part of a ready total.`);
    return { amount: low * count, words: count > 1 ? `${words} at Rs. ${low}` : `${words} Rs. ${low}` };
  });
  if (withDelivery) parts.push({ amount: DELIVERY_RUPEES, words: `delivery ${DELIVERY_FEE}` });
  return {
    breakdown: parts.map(({ words }) => words).join(", "),
    total: `Rs. ${rupees.format(parts.reduce((sum, { amount }) => sum + amount, 0))}`,
  };
}

export async function AreaLanding({ area, heading, distance, withDelivery = false, ordersTitle, orders, rates, faqs }: AreaLandingProps) {
  const { settings, hours } = await getContactSiteData();
  const name = AREA_PAGES.find(({ slug }) => slug === area.slug)!.name;
  const pageUrl = `${SITE_URL}/${area.slug}`;
  const whatsappNumber = settings.whatsapp_e164 || settings.phone_e164 || "+923492568864";
  const inquiry = `Hello ${settings.business_name}, I’m in ${name}. I’d like to print a file. Can you confirm the price?`;
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: area.title,
      serviceType: "Printing and photocopying",
      description: area.searchDescription ?? area.description,
      url: pageUrl,
      areaServed: { "@type": "Place", name: `${name}, Karachi` },
      provider: shopProvider(settings, hours),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name, item: pageUrl },
      ],
    },
  ];

  return (
    <div className="press">
      {schemas.map((data) => (
        <script key={data["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
      ))}
      <StitchHeader settings={settings} hours={hours} />
      <main id="main-content" className="service-guide">
        <PageHead
          title={heading}
          ink="desk"
          aside={
            <dl className="facts shop-card">
              <div><dt>Distance</dt><dd>{distance}</dd></div>
              <div><dt>Delivery</dt><dd>{DELIVERY_FEE}</dd></div>
              <div><dt>Small jobs</dt><dd>{SMALL_JOB_TIME}</dd></div>
              {formatGroupedHours(hours).map(({ label, time }) => <div key={label}><dt>{label}</dt><dd>{time.replaceAll(":00 ", " ")}</dd></div>)}
            </dl>
          }
        >
          <p>{area.description}</p>
          <div className="page-head__actions">
            <TrackedLink eventName="whatsapp_click" href={whatsappUrl(whatsappNumber, inquiry)} target="_blank" rel="noopener noreferrer" className="btn btn--big btn--key">
              <BrandIcon name="whatsapp" size={19} badge={false} /> Send a file on WhatsApp
            </TrackedLink>
          </div>
          <FileCare />
        </PageHead>
        <section className="band" aria-labelledby="orders-title">
          <div className="wrap">
            <h2 id="orders-title">{ordersTitle}</h2>
            <p className="orders__hint">Choose one to order it on WhatsApp.{!withDelivery && ` Delivery is ${DELIVERY_FEE} more.`}</p>
            <ul className="orders">
              {orders.map((order) => {
                const { breakdown, total } = priceOrder(order, withDelivery);
                const message = `Hello ${settings.business_name}, I’m in ${name}. I’d like this order: ${order.title} (${breakdown}). Total on your website: ${total}${withDelivery ? "" : ", without delivery"}.`;
                return (
                  <li key={order.title}>
                    <TrackedLink eventName="whatsapp_click" href={whatsappUrl(whatsappNumber, message)} target="_blank" rel="noopener noreferrer">
                      <span><strong>{order.title}</strong><small>{breakdown.replaceAll("Rs. ", "Rs.\u00a0")}</small></span>
                      <b>{total}</b>
                    </TrackedLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
        <PriceDesk id="price" title="Something else?" rates={pickRates(rates)} startDelivered={withDelivery} whatsappNumber={whatsappNumber} businessName={settings.business_name} />
        <FaqList title="Good to know" items={faqs} />
        <section className="band band--desk get-in-touch" aria-label="Visit the shop">
          <div className="wrap">
            <StitchVisitShop settings={settings} hours={hours} locationLabel={businessLocationLabel(settings.address)} />
          </div>
        </section>
      </main>
      <StitchFooter settings={settings} />
      <StitchFloatingActions settings={settings} whatsappMessage={inquiry} />
    </div>
  );
}
