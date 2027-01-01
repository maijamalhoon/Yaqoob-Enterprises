import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { serviceStatusLabel } from "@/app/services/status-label";
import { SITE_URL } from "@/lib/env";
import { PRINT_PAGES, servicePath } from "@/lib/service-paths";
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

export function GuideServices({ title, category, services, isFallback }: {
  title: string; category: Category; services: Service[]; isFallback: boolean;
}) {
  if (!services.length) return null;
  const rows = category.slug === "printing-photos"
    ? PRINT_PAGES.map(({ href, title: name }) => ({ id: href, href, name, status: "active" as const }))
    : services.map((item) => ({ id: item.id, href: servicePath(category.slug, item.slug), name: item.title, status: item.status }));
  return (
    <section className="band guide-directory" id="service-links">
      <div className="wrap">
        <h2>{title}</h2>
        <ul className="link-rows">{rows.map((item) => (
          <li key={item.id}>
            <Link className="service-detail-link" href={item.href}>
              <span>{item.name}{(isFallback || item.status !== "active") && <span className="tag">{serviceStatusLabel(item.status, isFallback)}</span>}</span>
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}</ul>
      </div>
    </section>
  );
}
