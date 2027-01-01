import Link from "next/link";
import { AREA_PAGES } from "@/lib/area-pages";
import { getOpeningHoursSpecification } from "@/lib/business-hours";
import { landingMetadata } from "@/lib/service-seo";
import { ChevronRight, Navigation, Phone } from "lucide-react";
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
import { shopPostalAddress } from "@/lib/business-schema";
import { GOOGLE_RATING } from "@/lib/google-reviews";
import { DELIVERY_AREAS, DELIVERY_FEE } from "@/lib/delivery";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL, SHOP_LANDMARK, SHOP_LOCATION } from "@/lib/business-links";

export const metadata = landingMetadata({
  slug: "contact",
  title: "Contact & Hours in Akhtar Colony",
  description: "Find Yaqoob Enterprises near Jamia Masjid Muhammadi, Sector B, Akhtar Colony, Karachi. See opening hours, directions and delivery areas.",
});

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
    address: shopPostalAddress(exactAddress),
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
          title="Contact and directions"
          ink="desk"
          aside={
            <dl className="facts shop-card">
              {groupedHours.length
                ? groupedHours.map((group) => <div key={group.label}><dt>{group.label}</dt><dd>{group.time}</dd></div>)
                : <div><dt>Hours</dt><dd>Message us to confirm today’s hours.</dd></div>}
              <div><dt>Phone</dt><dd>{settings.phone_display || phone}</dd></div>
              <div><dt>Languages</dt><dd>Urdu and English</dd></div>
              <div><dt>Google</dt><dd>{GOOGLE_RATING.score} from {GOOGLE_RATING.count} reviews</dd></div>
            </dl>
          }
        >
          <address className={styles.address}>
            {exactAddress}
            {!/masjid muhammadi/i.test(exactAddress) && <small>{SHOP_LANDMARK}.</small>}
          </address>
          <CopyableAddress address={exactAddress} />
          <div className="page-head__actions contact-actions">
            <TrackedLink eventName="directions_click" href={directionsUrl} rel="noopener noreferrer" target="_blank" className="btn btn--key btn--big">
              <Navigation size={18} aria-hidden="true" /> Get directions
            </TrackedLink>
            <TrackedLink eventName="call_click" href={callUrl} className="btn btn--line btn--big">
              <Phone size={18} aria-hidden="true" /> Call
            </TrackedLink>
            <TrackedLink eventName="whatsapp_click" href={whatsappLink} rel="noopener noreferrer" target="_blank" className="btn btn--line btn--big">
              <BrandIcon name="whatsapp" size={18} badge={false} /> WhatsApp
            </TrackedLink>
          </div>
        </PageHead>

        <section id="delivery" className="band">
          <div className="wrap">
            <h2>Delivery for {DELIVERY_FEE}</h2>
            <ul className={styles.areas}>
              {DELIVERY_AREAS.map((area) => <li key={area}>{area}</li>)}
            </ul>
            <p className={styles.note}>Live somewhere else? Ask us on WhatsApp.</p>
            <h2 className={styles.nearby}>Ready prices near you</h2>
            <ul className="link-rows">
              {AREA_PAGES.map(({ slug, name }) => (
                <li key={slug}><Link href={`/${slug}`}>{name}<ChevronRight size={18} aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
