import { getOpeningHoursSpecification } from "@/lib/business-hours";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Navigation } from "lucide-react";
import styles from "../shop-info.module.css";
import { PageHead } from "@/components/press/page-head";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import { formatGroupedHours, getContactSiteData, whatsappUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "@/lib/business-links";

export const metadata: Metadata = {
  title: "About Our Shop in Akhtar Colony",
  description:
    "About Yaqoob Enterprises, a printing, photocopy and NADRA e-Sahulat shop in Akhtar Colony, Karachi.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About Yaqoob Enterprises | Akhtar Colony, Karachi",
    description:
      "Printing, photocopy and NADRA e-Sahulat services at Yaqoob Enterprises in Akhtar Colony, Karachi.",
    url: `${SITE_URL}/about`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Yaqoob Enterprises | Akhtar Colony, Karachi",
    description:
      "Printing, photocopy and NADRA e-Sahulat services at Yaqoob Enterprises in Akhtar Colony, Karachi.",
  },
};

export default async function AboutPage() {
  const { settings, hours } = await getContactSiteData();
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappLink = whatsappUrl(settings.whatsapp_e164 || phone, `Hello ${settings.business_name}, I’d like to ask about your services.`);
  const pageUrl = `${SITE_URL}/about`;
  const groupedHours = formatGroupedHours(hours);
  const openingHoursSpecification = getOpeningHoursSpecification(hours);

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "About", item: pageUrl },
    ],
  };

  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    sameAs: [GOOGLE_BUSINESS_PROFILE_URL],
    hasMap: SHOP_DIRECTIONS_URL,
    name: settings.business_name,
    telephone: phone,
    url: SITE_URL,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Karachi",
      addressRegion: "Sindh",
      postalCode: SHOP_LOCATION.postalCode,
      addressCountry: "PK",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SHOP_LOCATION.latitude,
      longitude: SHOP_LOCATION.longitude,
    },
    openingHoursSpecification: hours.length ? openingHoursSpecification : undefined,
  };

  return (
    <div className="press">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(aboutSchema) }}
      />

      <StitchHeader settings={settings} hours={hours} />

      <main id="main-content">
        <PageHead title={`About ${settings.business_name}`} ink="desk" figure="photocopying">
          <p>We’re a print and photocopy shop in Akhtar Colony, Karachi. Our team also prepares documents, takes passport photos and runs an authorised NADRA e-Sahulat counter.</p>
          <div className="page-head__actions">
            <Link className="btn btn--key btn--big" href="/services">
              Browse services <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <TrackedLink eventName="whatsapp_click" href={whatsappLink} rel="noopener noreferrer" target="_blank" className="btn btn--line btn--big">
              <BrandIcon name="whatsapp" size={18} badge={false} /> Chat on WhatsApp
            </TrackedLink>
          </div>
        </PageHead>

        <section className="band">
          <div className="wrap directory__group">
            <div className={styles.visit}>
              <h2>Visit the shop</h2>
              <p>{settings.address}</p>
              <div className={styles.actions}>
                <TrackedLink eventName="directions_click" className="link" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
                  <Navigation size={16} aria-hidden="true" /> Get directions
                </TrackedLink>
                <a className="link" href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noopener noreferrer">Google Business Profile</a>
              </div>
            </div>
            <dl className={styles.facts}>
              {groupedHours.length ? groupedHours.map((group) => (
                <div key={group.label}><dt>{group.label}</dt><dd>{group.time}</dd></div>
              )) : <div><dt>Hours</dt><dd>Call before visiting</dd></div>}
              <div>
                <dt>Phone</dt>
                <dd><TrackedLink eventName="call_click" href={`tel:${phone}`}>{settings.phone_display || phone}</TrackedLink></dd>
              </div>
              <div><dt>Languages</dt><dd>Urdu and English</dd></div>
            </dl>
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} hours={hours} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
