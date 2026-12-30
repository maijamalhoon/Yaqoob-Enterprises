import { Navigation } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { businessLocationLabel } from "@/lib/business-display";
import { getOpeningHoursSpecification } from "@/lib/business-hours";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { shopPostalAddress } from "@/lib/business-schema";
import { getContactSiteData, whatsappUrl } from "@/lib/data";
import { DELIVERY_AREAS } from "@/lib/delivery";
import { SITE_URL } from "@/lib/env";
import type { FaqItem } from "@/lib/faq-data";
import { rateGroups } from "@/lib/rate-list";
import type { LandingService } from "@/lib/service-seo";
import { serializeJsonLd } from "@/lib/structured-data";
import { BrandIcon } from "./brand-icon";
import { FileCare } from "./file-care";
import { GoogleRatingLink } from "./google-reviews";
import { FaqList } from "./press/faq-list";
import { GuideTrail } from "./press/service-guide";
import { PageHead, type Ink } from "./press/page-head";
import type { FigureId } from "./press/sheet-figures";
import { ShopStatus } from "./shop-status";
import { StitchFloatingActions } from "./stitch-floating-actions";
import { StitchFooter } from "./stitch-footer";
import { StitchHeader } from "./stitch-header";
import { TrackedLink } from "./tracked-link";

// Customers bring paper for these, so there is no file to delete.
const broughtToShop = new Set<string>(["lamination-binding", "document-scanning"]);

interface ServiceLandingProps {
  service: LandingService & { slug: FigureId };
  heading: string;
  message: string;
  actionLabel?: string;
  ink: Ink;
  rateLabel?: string;
  faqs: FaqItem[];
  children: ReactNode;
}

// Keep the page, search results and mobile contact bar in sync for each service.
export async function ServiceLanding({
  service, heading, message, actionLabel = "Send a file on WhatsApp", ink, rateLabel, faqs, children,
}: ServiceLandingProps) {
  const { settings, hours } = await getContactSiteData();
  const phone = settings.phone_e164 || "+923492568864";
  const inquiry = `Hello ${settings.business_name}, ${message}`;
  const pageUrl = `${SITE_URL}/${service.slug}`;
  const rates = rateGroups.find((group) => group.items.some((item) => item.label === rateLabel));
  const rate = rates?.items.find((item) => item.label === rateLabel);
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: service.title,
    serviceType: heading,
    description: service.description,
    url: pageUrl,
    areaServed: [businessLocationLabel(settings.address), ...DELIVERY_AREAS].map((name) => ({ "@type": "Place", name })),
    provider: {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: settings.business_name,
      telephone: phone,
      hasMap: SHOP_DIRECTIONS_URL,
      openingHoursSpecification: hours.length ? getOpeningHoursSpecification(hours) : undefined,
      address: shopPostalAddress(settings.address),
    },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <div className="press">
      {[serviceSchema, faqSchema].map((data) => (
        <script key={data["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
      ))}
      <StitchHeader settings={settings} hours={hours} />
      <main id="main-content" className="service-guide service-guide--print">
        <PageHead title={heading} ink={ink} figure={service.slug} trail={<GuideTrail title={heading} path={`/${service.slug}`} />}>
          <p>{service.description}</p>
          {rates && rate && (
            <p>
              <Link className="link" href={`/rates#${rates.id}`}>
                {rates.id === "black-and-white" && "B&W "}
                {rate.previewLabel?.replace(" · ", ", set of ") || rate.label} · Rs. {rate.price}
              </Link>
            </p>
          )}
          <div className="page-head__actions">
            <TrackedLink
              eventName="whatsapp_click"
              href={whatsappUrl(settings.whatsapp_e164 || phone, inquiry)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--big btn--key"
            >
              <BrandIcon name="whatsapp" size={19} badge={false} /> {actionLabel}
            </TrackedLink>
            <TrackedLink eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="btn btn--line btn--big">
              <Navigation size={18} aria-hidden="true" /> Get directions
            </TrackedLink>
          </div>
          {!broughtToShop.has(service.slug) && <FileCare />}
          <p className="page-head__facts"><ShopStatus hours={hours} /><GoogleRatingLink /></p>
        </PageHead>
        {children}
        <FaqList title="Common questions" items={faqs} />
      </main>
      <StitchFooter settings={settings} hours={hours} />
      <StitchFloatingActions settings={settings} whatsappMessage={inquiry} />
    </div>
  );
}
