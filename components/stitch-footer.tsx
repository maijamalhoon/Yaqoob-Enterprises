import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { TrackedLink } from "@/components/tracked-link";
import { GOOGLE_BUSINESS_PROFILE_URL, SHOP_DIRECTIONS_URL } from "@/lib/business-links";
import { TYPING_PAGE } from "@/lib/service-seo";
import { ShopStatus } from "./shop-status";
import type { BusinessHour, BusinessSettings } from "@/lib/types";

const services = [
  { href: "/printing", label: "Printing" },
  { href: "/photocopying", label: "Photocopy & photostat" },
  { href: "/photo-printing", label: "Passport size photos" },
  { href: "/document-scanning", label: "Document scanning" },
  { href: "/lamination-binding", label: "Lamination & binding" },
  { href: "/notes-printing", label: "Notes & exam papers" },
  { href: TYPING_PAGE, label: "Composing & typing" },
  { href: "/bulk-printing", label: "Bulk printing" },
];

interface StitchFooterProps {
  settings: BusinessSettings;
  hours: BusinessHour[];
}

export function StitchFooter({ settings, hours }: StitchFooterProps) {
  const phone = settings.phone_e164 || "+923492568864";
  return (
    <footer id="site-footer" className="press-footer" data-purpose="footer">
      <div className="wrap press-footer__grid">
        <div className="press-footer__brand">
          <Link className="footer-wordmark" href="/">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-icon-white.svg" width={1065} height={657} alt="" loading="lazy" />
            <strong>{settings.business_name}</strong>
          </Link>
          <p>{settings.address || "Akhtar Colony, Karachi"}</p>
          <p><ShopStatus hours={hours} /></p>
        </div>
        <nav aria-label="Popular services">
          <h2>Services</h2>
          {services.map(({ href, label }) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}
        </nav>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <Link href="/services">All services</Link>
          <Link href="/rates">Rate list</Link>
          <Link href="/about" prefetch={false}>About</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy" prefetch={false}>Privacy</Link>
        </nav>
        <div className="press-footer__reach">
          <h2>Get in touch</h2>
          <TrackedLink href={`tel:${phone}`} eventName="call_click">{settings.phone_display || phone}</TrackedLink>
          <TrackedLink href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" eventName="directions_click">Directions</TrackedLink>
          <a href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noopener noreferrer">Google Business Profile <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="wrap press-footer__end">
        <span>© {new Date().getFullYear()} {settings.business_name}</span>
        <a href="#page-top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
