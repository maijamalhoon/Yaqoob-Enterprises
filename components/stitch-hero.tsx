import Image from "next/image";
import localFont from "next/font/local";
import printStudy from "@/public/images/karachi-print-study.webp";
import Link from "next/link";
import { ArrowDown, MapPin, Store, Truck } from "lucide-react";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { whatsappUrl } from "@/lib/data";
import type { BusinessSettings } from "@/lib/types";
import { BrandIcon } from "./brand-icon";
import { TrackedLink } from "./tracked-link";

// Only the homepage uses this face. Regenerate if the italic heading changes:
// pyftsubset app/fonts/instrument-serif-italic.woff --text="print shop." --flavor=woff --output-file=app/fonts/print-shop.woff
const editorialFont = localFont({
  src: "../app/fonts/print-shop.woff",
  weight: "400",
  style: "italic",
  // Next shares the CSS chunk with inner pages. Fetch only where the face is used.
  preload: false,
  display: "swap",
  variable: "--font-editorial",
});

interface StitchHeroProps {
  settings: BusinessSettings;
  locationLabel: string;
}

export function StitchHero({ settings, locationLabel }: StitchHeroProps) {
  const order = whatsappUrl(
    settings.whatsapp_e164 || settings.phone_e164 || "+923492568864",
    `Hello ${settings.business_name}, I’d like to print a file. Please confirm the price and collection time.`,
  );

  return (
    <section id="hero-section" className="print-intro">
      <div className="wrap print-intro__grid">
        <div className="print-intro__copy">
          <TrackedLink id="hero-directions-cta" className="shop-location" eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
            <MapPin size={15} aria-hidden="true" />{locationLabel}
          </TrackedLink>
          <h1>Your local<br /><em className={editorialFont.variable}>print shop.</em></h1>
          <p>Document printing, photocopies and passport photos. Send us your files on WhatsApp for a quote.</p>
          <div className="print-intro__actions">
            <TrackedLink id="hero-whatsapp-cta" className="btn btn--key btn--big" eventName="whatsapp_click" href={order} target="_blank" rel="noopener noreferrer">
              <BrandIcon name="whatsapp" size={19} badge={false} /> Send a file
            </TrackedLink>
            <a className="btn btn--line btn--big" href="#rates-preview">View print rates <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <div className="print-intro__pickup">
            <Link href="/contact"><Store size={16} aria-hidden="true" /> In-store pickup</Link>
            <a href="#quick-request"><Truck size={17} aria-hidden="true" /> Local delivery</a>
          </div>
        </div>
        <figure className="print-cover">
          <Image src={printStudy} alt="A Karachi poster featuring Mohatta Palace, laid out with paper colour swatches" sizes="(max-width: 760px) 94vw, (max-width: 1440px) 48vw, 650px" preload />
          <figcaption>
            <span><i className="ink-strip" aria-hidden="true" />Colour print</span>
            <span>Mohatta Palace, Karachi</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
