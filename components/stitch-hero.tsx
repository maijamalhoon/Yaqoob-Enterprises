import Link from "next/link";
import { ArrowRight, MapPin, Phone, Navigation } from "lucide-react";
import type { BusinessSettings, GalleryImage } from "@/lib/types";
import { StitchShopLoop } from "./stitch-shop-loop";
import { PrintPreview } from "./print-preview";
import { BrandIcon } from "./brand-icon";
import { TrackedLink } from "./tracked-link";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import styles from "./customer-site.module.css";

interface StitchHeroProps {
  settings: BusinessSettings;
  statusText: string;
  locationLabel: string;
  gallery: GalleryImage[];
}

export function StitchHero({
  settings,
  statusText,
  locationLabel,
  gallery,
}: StitchHeroProps) {
  const phone = settings.phone_e164 || "+923492568864";
  const hasGallery = gallery.some((image) => image.is_active);
  const whatsappLink = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(`Hello ${settings.business_name}, I want to send a document or inquire about a service. My requirement is: `)}`;

  return (
    <section id="hero-section" className={styles.hero} data-purpose="hero">
      <div className={`public-container ${styles.heroGrid}`}>
        <div className={styles.heroCopy}>
          <div id="hero-location-pill" className={styles.status}>
            <span>
              <i
                className={`${styles.dot} ${statusText.startsWith("Open now") ? styles.open : ""}`}
                aria-hidden="true"
              />
              {statusText || "Check hours on WhatsApp"}
            </span>
            <span>
              <MapPin size={14} aria-hidden="true" />
              {locationLabel}
            </span>
          </div>
          <h1 className={styles.title}>
            Printing &amp; photocopying in Karachi
          </h1>
          <p className={styles.lead}>
            Notes, colour prints, photos &amp; NADRA e-Sahulat. Send your file;
            collect or request local delivery.
          </p>
          <div
            className={`mobile-hero-actions flex items-center gap-3 ${styles.actions}`}
          >
            <TrackedLink
              id="hero-call-btn"
              eventName="call_click"
              href={`tel:${phone}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 font-semibold rounded-xl border border-slate-300"
            >
              <Phone size={16} aria-hidden="true" />
              Call
            </TrackedLink>
            <TrackedLink
              id="hero-whatsapp-cta"
              eventName="whatsapp_click"
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 font-semibold rounded-xl"
            >
              <BrandIcon name="whatsapp" size={17} badge={false} />
              <span>Send a file on WhatsApp</span>
            </TrackedLink>
            <TrackedLink
              id="hero-directions-cta"
              eventName="directions_click"
              href={SHOP_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 font-semibold rounded-xl border border-slate-300"
            >
              <Navigation size={16} aria-hidden="true" />
              Directions
            </TrackedLink>
          </div>
          <Link href="/rates" className={styles.rateLink}>
            View printing rates <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.visual}>
          {hasGallery ? (
            <StitchShopLoop
              galleryImages={gallery}
              locationLabel={locationLabel}
            />
          ) : (
            <PrintPreview />
          )}
        </div>
      </div>
    </section>
  );
}
