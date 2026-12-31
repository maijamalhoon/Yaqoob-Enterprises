import type { Metadata } from "next";
import Link from "next/link";
import { Navigation, Phone, Info } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { notFound } from "next/navigation";
import { FaqItems } from "@/components/press/faq-list";
import { serviceStatusLabel } from "@/app/services/status-label";
import { GuideChecklist, GuideServices, GuideSheet, GuideTrail } from "@/components/press/service-guide";
import { PageHead } from "@/components/press/page-head";
import { TrackedLink } from "@/components/tracked-link";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { FileCare } from "@/components/file-care";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { shopPostalAddress } from "@/lib/business-schema";
import { getOpeningHoursSpecification } from "@/lib/business-hours";
import { businessCity } from "@/lib/business-display";
import {
  getPublicServicePaths,
  getServiceBySlugs,
  getSiteData,
  whatsappUrl,
} from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { canFulfillService, getCustomerServiceModes } from "@/lib/service-availability";
import { getServiceSeo } from "@/lib/service-seo";
import { serializeJsonLd } from "@/lib/structured-data";

// Categories where customers send a file or a copy of their ID.
const filesAreSent = new Set(["printing-photos", "typing-online", "documents"]);

export async function generateStaticParams() {
  const paths = await getPublicServicePaths();
  return paths.map(({ categorySlug, serviceSlug }) => ({ slug: categorySlug, serviceSlug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; serviceSlug: string }>;
}): Promise<Metadata> {
  const { slug, serviceSlug } = await params;
  const [match, site] = await Promise.all([
    getServiceBySlugs(slug, serviceSlug),
    getSiteData(),
  ]);
  if (!match) return {};
  const seo = getServiceSeo(match.category, match.service, site.settings);

  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: seo.canonicalPath },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: site.settings.business_name,
      url: seo.canonicalPath,
      title: seo.title,
      description: seo.description,
      images: [{
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: `${match.service.title} — ${site.settings.business_name}`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: ["/opengraph-image.jpg"],
    },
  };
}

export default async function PublicServicePage({
  params,
}: {
  params: Promise<{ slug: string; serviceSlug: string }>;
}) {
  const { slug, serviceSlug } = await params;
  const [match, site] = await Promise.all([
    getServiceBySlugs(slug, serviceSlug),
    getSiteData(),
  ]);
  if (!match) notFound();

  const { category, service } = match;
  const seo = getServiceSeo(category, service, site.settings);
  const modes = getCustomerServiceModes(service);
  const phone = site.settings.phone_e164 || "+923492568864";
  const available = !site.isFallback && canFulfillService(service);
  const needsBooking = available && (service.appointment_required || service.status === "appointment_only");
  const request = !available
    ? "when this will be available."
    : needsBooking
      ? "how to arrange an appointment."
      : "the price and requirements.";
  const message = `Hello ${site.settings.business_name}, I’m interested in ${service.title}. Please let me know ${request}`;
  const relatedServices = (category.services || []).filter((item) => item.id !== service.id).slice(0, 4);
  const pageUrl = `${SITE_URL.replace(/\/$/, "")}${seo.canonicalPath}`;
  const city = businessCity(site.settings.address);
  const serviceAreas = [
    { "@type": "City", name: city },
    ...site.coverage.slice(0, 12).map((area) => ({ "@type": "Place", name: area.name })),
  ];

  const serviceData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${pageUrl}#service`,
    name: service.title,
    serviceType: service.title,
    description: seo.description,
    url: pageUrl,
    areaServed: serviceAreas,
    provider: {
      "@type": "LocalBusiness",
      "@id": `${SITE_URL}/#business`,
      name: site.settings.business_name,
      telephone: phone,
      hasMap: SHOP_DIRECTIONS_URL,
      openingHoursSpecification: site.hours.length ? getOpeningHoursSpecification(site.hours) : undefined,
      address: shopPostalAddress(site.settings.address),
    },
  };

  const faqData =
    seo.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: seo.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="press">
      {!site.isFallback && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceData) }} />}
      {!site.isFallback && faqData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqData) }} />}
      <StitchHeader settings={site.settings} hours={site.hours} />
      {site.isFallback && <PublicDataNotice />}
      <main id="main-content" className="service-guide">
        <PageHead title={seo.heading} ink="desk"
          trail={<GuideTrail category={category} title={seo.heading} path={seo.canonicalPath} />}
          aside={<GuideSheet title="What to bring" location={seo.location}>
            {service.requirements?.length > 0
              ? <GuideChecklist items={service.requirements} />
              : <p>Message the shop before visiting to confirm what you’ll need.</p>}
          </GuideSheet>}
        >
          <p>{service.short_description || seo.description}</p>
          {(site.isFallback || service.status !== "active") && (
            <p><span className="tag">{serviceStatusLabel(service.status, site.isFallback)}</span></p>
          )}
          <div className="page-head__actions">
            <TrackedLink className="btn btn--big btn--key" eventName="whatsapp_click" href={whatsappUrl(site.settings.whatsapp_e164 || phone, message)} target="_blank" rel="noopener noreferrer">
              <BrandIcon name="whatsapp" size={18} badge={false} />
              {needsBooking ? "Book on WhatsApp" : "Ask on WhatsApp"}
            </TrackedLink>
            {category.slug === "printing-photos" ? (
              <Link className="btn btn--line btn--big" href="/rates">View rates</Link>
            ) : seo.isBiometric ? (
              <TrackedLink className="btn btn--line btn--big" href={`tel:${phone}`} eventName="call_click">
                <Phone size={18} aria-hidden="true" /> Call before visiting
              </TrackedLink>
            ) : (
              <TrackedLink className="btn btn--line btn--big" href={SHOP_DIRECTIONS_URL} eventName="directions_click" target="_blank" rel="noopener noreferrer">
                <Navigation size={18} aria-hidden="true" /> Get directions
              </TrackedLink>
            )}
          </div>
          {filesAreSent.has(category.slug) && <FileCare />}
          {(modes.length > 0 || needsBooking) && (
            <ul className="guide-modes" aria-label="Service options">
              {modes.map((mode) => <li key={mode}>{mode}</li>)}
              {needsBooking && <li>Appointment required</li>}
            </ul>
          )}
        </PageHead>

        <div className="band guide-details">
          <div className="wrap guide-details__grid">
            <section>
              <h2>{seo.commonRequests.length ? "What we can help with" : "Service details"}</h2>
              {seo.commonRequests.length ? (
                <ul className="guide-requests">{seo.commonRequests.map((item) => <li key={item}>{item}</li>)}</ul>
              ) : <p>{service.detailed_description || service.short_description || seo.description}</p>}
              {service.important_note && <div className="guide-note"><Info size={18} aria-hidden="true" /><p>{service.important_note}</p></div>}
            </section>
            {seo.faqs.length > 0 && (
              <section className="guide-questions">
                <h2>Common questions</h2>
                <FaqItems items={seo.faqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />
              </section>
            )}

            {seo.officialContext && (
              <section className="seo-official-reference">
                <h2>{seo.officialContext.title}</h2>
                <p>{seo.officialContext.body}</p>
                <p className="fine-print">The relevant authority decides eligibility. Please confirm system availability before visiting.</p>
                <a className="link" href={seo.officialContext.url} target="_blank" rel="noopener noreferrer">Read the {seo.officialContext.source} guidance</a>
              </section>
            )}
          </div>
        </div>

        <GuideServices title="Related services" category={category} services={relatedServices} isFallback={site.isFallback} />
      </main>
      <StitchFooter settings={site.settings} hours={site.hours} />
      <StitchFloatingActions settings={site.settings} whatsappMessage={message} />
    </div>
  );
}
