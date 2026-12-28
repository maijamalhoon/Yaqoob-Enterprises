import type { Metadata } from "next";
import Link from "next/link";
import { Navigation, Phone } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/press/faq-list";
import { serviceStatusLabel } from "@/app/services/status-label";
import { PageHead } from "@/components/press/page-head";
import { TrackedLink } from "@/components/tracked-link";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "@/lib/business-links";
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
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${match.service.title} — ${site.settings.business_name}`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: ["/opengraph-image"],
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

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
      { "@type": "ListItem", position: 3, name: category.title, item: `${SITE_URL}/services/${category.slug}` },
      { "@type": "ListItem", position: 4, name: service.title, item: pageUrl },
    ],
  };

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
      address: {
        "@type": "PostalAddress",
        streetAddress: site.settings.address,
        addressLocality: city,
        addressRegion: "Sindh",
        postalCode: SHOP_LOCATION.postalCode,
        addressCountry: "PK",
      },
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbData) }} />
      {!site.isFallback && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceData) }} />}
      {!site.isFallback && faqData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqData) }} />}
      <StitchHeader settings={site.settings} hours={site.hours} />
      {site.isFallback && <PublicDataNotice />}
      <main id="main-content">
        <PageHead title={seo.heading} ink={category.slug === "biometric" ? "key" : "cyan"} figure={category.slug === "biometric" ? "nadra-esahulat" : service.slug === "passport-size-photos" ? "photo-printing" : category.slug === "printing-photos" ? "color-printing" : undefined} back={{ href: `/services/${category.slug}`, label: category.title }}>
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
          <nav aria-label="Browse services">
            <Link href="/services">All services</Link>
            <Link href={`/services/${category.slug}`}>{category.title}</Link>
          </nav>
        </PageHead>

        <div className="band detail">
          <div className="wrap detail__grid">
            {seo.commonRequests.length > 0 ? (
              <section>
                <h2>What we do</h2>
                <ul className="ticks">{seo.commonRequests.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            ) : service.detailed_description && service.detailed_description !== service.short_description && (
              <section>
                <h2>Service details</h2>
                <p className="fine-print">{service.detailed_description}</p>
              </section>
            )}

            <div className="detail__side">
              {service.requirements?.length > 0 && (
                <section>
                  <h2>What you’ll need</h2>
                  <ul className="ticks">{service.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              )}
              {(modes.length > 0 || needsBooking) && (
                <section>
                  <h2>Service options</h2>
                  <ul className="ticks">
                    {modes.map((mode) => <li key={mode}>{mode}</li>)}
                    {needsBooking && <li>Appointment required</li>}
                  </ul>
                </section>
              )}
              {service.important_note && <p className="fine-print">{service.important_note}</p>}
            </div>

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

        {seo.faqs.length > 0 && <FaqList title="Common questions" items={seo.faqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />}

        {relatedServices.length > 0 && (
          <section className="band directory">
            <div className="wrap directory__group">
              <h2>Related services</h2>
              <ul>
                {relatedServices.map((item) => (
                  <li key={item.id}>
                    <Link href={`/services/${category.slug}/${item.slug}`}>
                      <h3>{item.title}</h3>
                      {item.short_description && <p>{item.short_description}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <StitchFooter settings={site.settings} hours={site.hours} />
      <StitchFloatingActions settings={site.settings} whatsappMessage={message} />
    </div>
  );
}
