import { getOpeningHoursSpecification } from "@/lib/business-hours";
import type { Metadata } from "next";
import { ArrowUpRight, Clock3, Fingerprint, MessageSquareText, Navigation, Phone, ReceiptText } from "lucide-react";
import Link from "next/link";
import styles from "../shop-info.module.css";
import { PageHead } from "@/components/press/page-head";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { CopyableAddress } from "@/components/copyable-address";
import { TrackedLink } from "@/components/tracked-link";
import { BrandIcon } from "@/components/brand-icon";
import { formatGroupedHours, getContactSiteData, whatsappUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL, SHOP_LOCATION } from "@/lib/business-links";

export const metadata: Metadata = {
  title: "Contact & Hours in Akhtar Colony",
  description:
    "Find Yaqoob Enterprises near Jamia Masjid Muhammadi, Sector B, Akhtar Colony, Karachi. Check opening hours, call or get directions.",
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    title: "Contact & Hours | Yaqoob Enterprises, Akhtar Colony",
    description:
      "Visit Yaqoob Enterprises in Sector B, Akhtar Colony, Karachi. Call, WhatsApp, or get directions.",
    url: `${SITE_URL}/contact`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact & Hours | Yaqoob Enterprises, Akhtar Colony",
    description:
      "Visit Yaqoob Enterprises in Sector B, Akhtar Colony, Karachi. Call, WhatsApp, or get directions.",
  },
};

export default async function ContactPage() {
  const { settings, hours } = await getContactSiteData();
  const phone = settings.phone_e164 || "+923492568864";
  const callUrl = `tel:${phone}`;
  const whatsappLink = whatsappUrl(settings.whatsapp_e164 || phone, `Hello ${settings.business_name}, could you help me plan a visit to your shop?`);
  const groupedHours = formatGroupedHours(hours);
  const directionsUrl = SHOP_DIRECTIONS_URL;

  const exactAddress = settings.address || "Plot No. 7, Street No. 1, Sector B, Akhtar Colony, Karachi, Pakistan";
  const openingHoursSpecification = getOpeningHoursSpecification(hours);

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}/contact` },
    ],
  };

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    sameAs: [GOOGLE_BUSINESS_PROFILE_URL],
    name: settings.business_name,
    telephone: phone,
    url: SITE_URL,
    hasMap: directionsUrl,
    openingHoursSpecification: hours.length ? openingHoursSpecification : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: exactAddress,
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
  };

  return (
    <div className="press">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(contactSchema) }}
      />

      <StitchHeader settings={settings} hours={hours} />

      <main id="main-content">
        <PageHead
          title="Contact & directions"
          ink="desk"
          aside={
            <section className={styles.schedule}>
              <h2><Clock3 size={22} aria-hidden="true" /> Opening hours</h2>
              {groupedHours.length ? (
                <dl>
                  {groupedHours.map((group) => (
                    <div key={group.label}>
                      <dt>{group.label}</dt>
                      <dd>{group.time}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p>Message us to confirm today’s hours.</p>
              )}
              <p>For local delivery, ask us to confirm your area and charges on WhatsApp.</p>
            </section>
          }
        >
          <address className={styles.address}>
            {exactAddress}
            {!/masjid muhammadi/i.test(exactAddress) && <small>Near Jamia Masjid Muhammadi.</small>}
          </address>
          <CopyableAddress address={exactAddress} />
          <div className="page-head__actions">
            <TrackedLink eventName="directions_click" href={directionsUrl} rel="noopener noreferrer" target="_blank" className="btn btn--key btn--big">
              <Navigation size={18} aria-hidden="true" /> Get directions
            </TrackedLink>
            <TrackedLink eventName="call_click" href={callUrl} className="btn btn--line btn--big">
              <Phone size={18} aria-hidden="true" /> {settings.phone_display || phone}
            </TrackedLink>
            <TrackedLink eventName="whatsapp_click" href={whatsappLink} rel="noopener noreferrer" target="_blank" className="btn btn--line btn--big">
              <BrandIcon name="whatsapp" size={18} badge={false} /> WhatsApp
            </TrackedLink>
          </div>
        </PageHead>

        <section className={`band ${styles.planning}`}>
          <div className="wrap">
            <h2>Before you visit</h2>
            <nav className={styles.resources} aria-label="Plan your visit">
              <Link href="/rates"><ReceiptText aria-hidden="true" /><span>Printing rates</span><ArrowUpRight size={17} aria-hidden="true" /></Link>
              <Link href="/nadra-esahulat"><Fingerprint aria-hidden="true" /><span>NADRA requirements</span><ArrowUpRight size={17} aria-hidden="true" /></Link>
              <Link href="/#quick-request"><MessageSquareText aria-hidden="true" /><span>Request a quote</span><ArrowUpRight size={17} aria-hidden="true" /></Link>
            </nav>
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} hours={hours} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
