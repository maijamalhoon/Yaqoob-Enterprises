import Image from "next/image";
import localFont from "next/font/local";
import printStudy from "@/public/images/karachi-print-study.webp";
import Link from "next/link";
import { ArrowDown, Clock, MapPin, ShieldCheck, Truck } from "lucide-react";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { whatsappUrl } from "@/lib/data";
import type { BusinessSettings } from "@/lib/types";
import { DELIVERY_FEE, SMALL_JOB_TIME } from "@/lib/delivery";
import { BrandIcon } from "./brand-icon";
import { GoogleRatingLink } from "./google-reviews";
import { TrackedLink } from "./tracked-link";

// Only these two words on the homepage use this face. To change them:
// pyftsubset instrument-serif-italic.woff --text="print shop." --flavor=woff --output-file=app/fonts/print-shop.woff
const signFont = localFont({
  src: "../app/fonts/print-shop.woff",
  weight: "400",
  style: "italic",
  // Next shares the CSS chunk with inner pages. Fetch only where the face is used.
  preload: false,
  display: "swap",
  variable: "--font-sign",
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
          <div className="print-intro__top">
            <TrackedLink id="hero-directions-cta" eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
              <MapPin aria-hidden="true" />{locationLabel}
            </TrackedLink>
            <GoogleRatingLink />
          </div>
          <h1>Your local <em className={signFont.variable}>print shop.</em></h1>
          <p>Prints, photocopies, scans and passport photos.</p>
          <div className="print-intro__actions">
            <TrackedLink id="hero-whatsapp-cta" className="btn btn--key btn--big" eventName="whatsapp_click" href={order} target="_blank" rel="noopener noreferrer">
              <BrandIcon name="whatsapp" size={19} badge={false} /> Send a file
            </TrackedLink>
            <a className="btn btn--line btn--big" href="#rates-preview">See prices <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <ul className="print-intro__facts">
            <li><Clock aria-hidden="true" />Small jobs in {SMALL_JOB_TIME}</li>
            <li><Link href="/contact#delivery"><Truck aria-hidden="true" />Delivery {DELIVERY_FEE}</Link></li>
            <li><Link href="/privacy#your-files"><ShieldCheck aria-hidden="true" />Files deleted after printing</Link></li>
          </ul>
        </div>
        <div className="print-cover">
          <Image src={printStudy} alt="A colour poster of Mohatta Palace, Karachi" sizes="(max-width: 760px) 92vw, (max-width: 1440px) 50vw, 690px" preload fetchPriority="high" />
        </div>
      </div>
    </section>
  );
}
