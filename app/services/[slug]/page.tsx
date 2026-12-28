import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { TrackedLink } from "@/components/tracked-link";
import { notFound } from "next/navigation";
import { serviceStatusLabel } from "@/app/services/status-label";
import { PageHead } from "@/components/press/page-head";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { getCategoryBySlug, getSiteData, whatsappUrl } from "@/lib/data";
import { getActiveServiceCategorySlugs } from "@/lib/public-category-slugs";
import { getCategorySeo } from "@/lib/service-seo";
import { SITE_URL } from "@/lib/env";
import { serializeJsonLd } from "@/lib/structured-data";

export async function generateStaticParams() {
  const categorySlugs = await getActiveServiceCategorySlugs();
  return categorySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [category, site] = await Promise.all([getCategoryBySlug(slug), getSiteData()]);
  if (!category) return {};
  const canonicalPath = `/services/${slug}`;
  const seo = getCategorySeo(category, site.settings);

  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: canonicalPath },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: site.settings.business_name,
      url: canonicalPath,
      title: seo.title,
      description: seo.description,
      images: [{
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${category.title} — ${site.settings.business_name}`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [category, site] = await Promise.all([getCategoryBySlug(slug), getSiteData()]);
  if (!category) notFound();
  const seo = getCategorySeo(category, site.settings);
  const inquiry = `Hello ${site.settings.business_name}, could you confirm the requirements and fees for ${category.title}?`;

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/services` },
      { "@type": "ListItem", position: 3, name: category.title, item: `${SITE_URL}/services/${category.slug}` },
    ],
  };

  const itemListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${category.title} in ${seo.location}`,
    description: seo.description,
    itemListElement: (category.services || []).map((service, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: service.title,
      description: service.short_description,
      url: `${SITE_URL}/services/${category.slug}/${service.slug}`,
    })),
  };

  return (
    <div className="press">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbData) }}
      />
      {!site.isFallback && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListData) }}
      />}
      <StitchHeader settings={site.settings} hours={site.hours} />
      {site.isFallback && <PublicDataNotice />}
      <main id="main-content">
        <PageHead title={seo.heading} ink={category.slug === "biometric" ? "key" : "cyan"} figure={category.slug === "printing-photos" ? "printing" : category.slug === "biometric" ? "nadra-esahulat" : undefined} back={{ href: "/services", label: "All services" }}>
          <p>{category.description || seo.description}</p>
          <div className="page-head__actions">
            <TrackedLink
              eventName="whatsapp_click"
              href={whatsappUrl(site.settings.whatsapp_e164 || site.settings.phone_e164, inquiry)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--key btn--big"
            >
              <BrandIcon name="whatsapp" size={18} badge={false} /> Ask on WhatsApp
            </TrackedLink>
            <Link className="btn btn--line btn--big" href="/services">All services</Link>
          </div>
          {category.slug === "printing-photos" && (
            <nav aria-label="Printing options">
              <Link href="/rates">Rates</Link>
              <Link href="/printing">Printing</Link>
              <Link href="/photocopying">Photocopying</Link>
              <Link href="/photo-printing">Photo prints</Link>
            </nav>
          )}
          {category.slug === "biometric" && <p><Link href="/nadra-esahulat" className="link">What to bring for verification</Link></p>}
        </PageHead>

        <section className="band directory">
          <div className="wrap directory__group">
            <h2>Service details</h2>
            <ul>
              {category.services?.map((service) => (
                <li key={service.id}>
                  <Link className="service-detail-link" href={`/services/${category.slug}/${service.slug}`}>
                    <h3>{service.title} <ArrowRight size={17} aria-hidden="true" /></h3>
                    {(site.isFallback || service.status !== "active") && <span className="tag">{serviceStatusLabel(service.status, site.isFallback)}</span>}
                    {service.short_description && <p>{service.short_description}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <StitchFooter settings={site.settings} hours={site.hours} />
      <StitchFloatingActions settings={site.settings} whatsappMessage={inquiry} />
    </div>
  );
}
