import { Navigation, Phone } from "lucide-react";
import { SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import type { BusinessSettings } from "@/lib/types";
import { BrandIcon } from "./brand-icon";
import { PrintPreview } from "./print-preview";
import { TrackedLink } from "./tracked-link";
import styles from "./printing-landing.module.css";

interface PrintingServiceHeroProps {
  settings: BusinessSettings;
  title: string;
  description: string;
  whatsappUrl: string;
  actionLabel?: string;
  student?: boolean;
  artworkLabel?: string;
  variant?: "document" | "bulk" | "photo";
}

export function PrintingServiceHero({
  settings,
  title,
  description,
  whatsappUrl,
  actionLabel = "Send on WhatsApp",
  student,
  artworkLabel,
  variant,
}: PrintingServiceHeroProps) {
  const phone = settings.phone_e164 || "+923492568864";
  return (
    <section className="bg-slate-50 border-b border-slate-200 py-10 sm:py-16">
      <div className={`${styles.hero} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}>
        <div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {title}
          </h1>
          <p>{description}</p>
          <div className="mobile-hero-actions flex flex-wrap items-center gap-3 pt-6">
            <TrackedLink
              eventName="call_click"
              href={`tel:${phone}`}
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-slate-900 font-bold text-sm rounded-xl border border-slate-300"
            >
              <Phone size={16} aria-hidden="true" />
              <span>{settings.phone_display || phone}</span>
            </TrackedLink>
            <TrackedLink
              eventName="whatsapp_click"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-emerald-600 text-white font-bold text-sm rounded-xl"
            >
              <BrandIcon name="whatsapp" size={16} badge={false} />
              <span>{actionLabel}</span>
            </TrackedLink>
            <TrackedLink
              eventName="directions_click"
              href={SHOP_DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-slate-900 font-bold text-sm rounded-xl border border-slate-300"
            >
              <Navigation size={16} aria-hidden="true" />
              <span>Get directions</span>
            </TrackedLink>
          </div>
        </div>
        <PrintPreview
          student={student}
          label={artworkLabel}
          variant={variant}
        />
      </div>
    </section>
  );
}
