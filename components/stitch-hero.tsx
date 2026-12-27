import Image from "next/image";
import Link from "next/link";
import { ArrowDown, MapPin } from "lucide-react";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { whatsappUrl } from "@/lib/data";
import type { BusinessHour, BusinessSettings } from "@/lib/types";
import { BrandIcon } from "./brand-icon";
import { ShopStatus } from "./shop-status";
import { TrackedLink } from "./tracked-link";

interface StitchHeroProps {
  settings: BusinessSettings;
  hours: BusinessHour[];
  locationLabel: string;
}

export function StitchHero({ settings, hours, locationLabel }: StitchHeroProps) {
  const order = whatsappUrl(
    settings.whatsapp_e164 || settings.phone_e164 || "+923492568864",
    `Hello ${settings.business_name}, I’d like to print a file. Please confirm the price and collection time.`,
  );

  return (
    <section id="hero-section" className="print-intro">
      <div className="wrap">
        <div className="print-intro__copy">
          <TrackedLink id="hero-directions-cta" className="shop-location" eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
            <MapPin size={18} aria-hidden="true" />{locationLabel}
          </TrackedLink>
          <h1>Printing &amp;<br /><span>Photocopying</span></h1>
          <p>Send your files on WhatsApp for a quote. Pick up your prints in store or request local delivery.</p>
          <div className="print-intro__actions">
            <TrackedLink id="hero-whatsapp-cta" className="btn btn--key btn--big" eventName="whatsapp_click" href={order} target="_blank" rel="noopener noreferrer">
              <BrandIcon name="whatsapp" size={21} badge={false} /> Send on WhatsApp
            </TrackedLink>
            <Link className="btn btn--line btn--big" href="#rates-preview">View rates <ArrowDown size={17} aria-hidden="true" /></Link>
          </div>
          <div className="print-intro__hours"><ShopStatus hours={hours} /></div>
        </div>
      </div>
      <div className="print-intro__image">
        <Image src="/images/karachi-colour-print.webp" alt="A colour print of Karachi’s Mohatta Palace emerging from a printer" fill sizes="(max-width: 760px) 100vw, 55vw" preload />
      </div>
    </section>
  );
}
