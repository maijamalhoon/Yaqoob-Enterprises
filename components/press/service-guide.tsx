import Link from "next/link";
import { ArrowRight, Check, ChevronRight, ClipboardList, MapPin } from "lucide-react";
import type { ReactNode } from "react";
import { serviceStatusLabel } from "@/app/services/status-label";
import { ServiceIcon } from "@/components/service-icon";
import { SITE_URL } from "@/lib/env";
import { servicePath } from "@/lib/service-paths";
import { serializeJsonLd } from "@/lib/structured-data";
import type { Service, ServiceCategory } from "@/lib/types";
import "./service-guide.css";

type Category = Pick<ServiceCategory, "title" | "slug" | "icon_key">;

export function GuideTrail({ category, title, path }: { category?: Category; title: string; path: string }) {
  const parents = [{ label: "Home", href: "/" }, { label: "Services", href: "/services" }];
  if (category) parents.push({ label: category.title, href: `/services/${category.slug}` });
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [...parents, { label: title, href: path }].map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.label, item: new URL(item.href, SITE_URL).href,
    })),
  };
  return (
    <nav className="guide-trail" aria-label="Breadcrumb">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <ol>{parents.map(({ label, href }, index) => (
        <li key={href}>{index > 0 && <ChevronRight size={13} aria-hidden="true" />}<Link href={href}>{label}</Link></li>
      ))}</ol>
    </nav>
  );
}

export function GuideSheet({ title, location, children }: { title: string; location: string; children: ReactNode }) {
  return (
    <aside className="guide-sheet" aria-label={title}>
      <div className="guide-sheet__paper">
        <h2><ClipboardList size={22} aria-hidden="true" />{title}</h2>
        {children}
        <Link href="/contact" className="guide-sheet__location"><MapPin size={15} aria-hidden="true" />{location}<ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </aside>
  );
}

export function GuideChecklist({ items }: { items: string[] }) {
  return <ul className="guide-checklist">{items.map((item) => (
    <li key={item}><Check size={16} aria-hidden="true" />{item}</li>
  ))}</ul>;
}

export function GuideServices({ title, category, services, isFallback }: {
  title: string; category: Category; services: Service[]; isFallback: boolean;
}) {
  if (!services.length) return null;
  return (
    <section className="band guide-directory" id="service-links">
      <div className="wrap">
        <div className="guide-directory__head">
          <h2>{title}</h2>
          <Link href="/services" className="link">All services <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <ul>{services.map((item) => (
          <li key={item.id}>
            <Link className="service-detail-link" href={servicePath(category.slug, item.slug)}>
              <ServiceIcon iconKey={category.icon_key} serviceSlug={item.slug} size={22} />
              <div>
                <h3>{item.title}</h3>
                {item.short_description && <p>{item.short_description}</p>}
                {(isFallback || item.status !== "active") && <span className="tag">{serviceStatusLabel(item.status, isFallback)}</span>}
              </div>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}</ul>
      </div>
    </section>
  );
}
