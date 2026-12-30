"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronRight, Copy, House, Info, LayoutGrid, MapPin, Menu, Phone, Printer, ReceiptText, X } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { TrackedLink } from "@/components/tracked-link";
import { ShopStatus } from "./shop-status";
import { SHOP_DIRECTIONS_URL, whatsappUrl } from "@/lib/business-links";
import type { BusinessHour, BusinessSettings } from "@/lib/types";

interface StitchHeaderProps {
  settings: BusinessSettings;
  hours: BusinessHour[];
}

const MENU = [
  { href: "/", label: "Home", icon: House },
  { href: "/services", label: "Services", icon: LayoutGrid },
  { href: "/rates", label: "Rates", icon: ReceiptText },
  { href: "/contact", label: "Contact", icon: MapPin },
];

const MOBILE_MENU = [
  ...MENU,
  { href: "/about", label: "About", icon: Info },
  { href: "/printing", label: "Printing", icon: Printer },
  { href: "/photocopying", label: "Photocopying", icon: Copy },
];

export function StitchHeader({ settings, hours }: StitchHeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [brandLead, ...brandRest] = settings.business_name.trim().split(/\s+/);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappLink = whatsappUrl(settings.whatsapp_e164 || phone,
    `Hello ${settings.business_name}, I need assistance with a service.`,
  );

  useEffect(() => {
    if (!open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current?.focus();
    }
    function closeOutside(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    }
    const desktop = window.matchMedia("(min-width: 1100px)");
    const closeMenu = () => setOpen(false);
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);

  function current(href: string, menu = MENU) {
    if (pathname === href) return "page";
    if (menu.some((item) => item.href === pathname)) return;
    const printingPage = ["/printing", "/photocopying", "/document-scanning", "/lamination-binding"].includes(pathname) || pathname.endsWith("-printing");
    if (href === "/services" && (pathname.startsWith("/services/") || printingPage)) return "location";
  }

  return (
    <>
      <a className="press-skip" href="#main-content">Skip to main content</a>
      <div className="shop-strip">
        <div className="wrap">
          {hours.length ? <ShopStatus hours={hours} /> : (
            <TrackedLink eventName="whatsapp_click" href={whatsappUrl(settings.whatsapp_e164 || phone, "Could you confirm today's opening hours?")} target="_blank" rel="noopener noreferrer">Check hours on WhatsApp</TrackedLink>
          )}
          <div className="shop-strip__links">
            <TrackedLink id="header-call-btn" eventName="call_click" href={`tel:${phone}`}>
              <Phone size={13} aria-hidden="true" />{settings.phone_display || phone}
            </TrackedLink>
            <TrackedLink eventName="directions_click" href={SHOP_DIRECTIONS_URL} target="_blank" rel="noopener noreferrer">
              Get directions <ArrowUpRight size={13} aria-hidden="true" />
            </TrackedLink>
          </div>
        </div>
      </div>
      <header ref={headerRef} id="site-header" className="press-header">
        <div className="wrap press-header__row">
          <Link id="brand-logo-link" className="press-brand" href="/" onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-icon.svg" width={1065} height={657} alt="" />
            <span><b>{brandLead}</b> <span>{brandRest.join(" ")}</span></span>
          </Link>

          <nav aria-label="Primary navigation" className="press-nav">
            {MENU.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={current(href)}>{label}</Link>
            ))}
          </nav>

          <div className="press-header__actions">
            <TrackedLink id="header-whatsapp-btn" className="btn btn--key" eventName="whatsapp_click" href={whatsappLink} rel="noopener noreferrer" target="_blank">
              <BrandIcon name="whatsapp" size={17} badge={false} /> WhatsApp us
            </TrackedLink>
            <button
              ref={menuButtonRef}
              id="mobileMenuBtn"
              type="button"
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="mobileDrawer"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              <span>{open ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>

        {open && (
          <nav id="mobileDrawer" aria-label="Mobile navigation" className="press-drawer">
            <div className="wrap">
              {MOBILE_MENU.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} aria-current={current(href, MOBILE_MENU)} onClick={() => setOpen(false)}>
                  <Icon size={19} aria-hidden="true" />
                  {label}
                  <ChevronRight size={16} aria-hidden="true" />
                </Link>
              ))}
              <p><ShopStatus hours={hours} /></p>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
