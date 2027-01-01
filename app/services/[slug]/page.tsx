import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandIcon } from "@/components/brand-icon";
import { TrackedLink } from "@/components/tracked-link";
import { notFound } from "next/navigation";
import { GuideServices, GuideSheet, GuideTrail } from "@/components/press/service-guide";
import { formatGroupedHours } from "@/lib/business-hours";
import { PageHead } from "@/components/press/page-head";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { getCategoryBySlug, getSiteData, whatsappUrl } from "@/lib/data";
import { getActiveServiceCategorySlugs } from "@/lib/public-category-slugs";
import { getCategorySeo } from "@/lib/service-seo";
import { SITE_URL } from "@/lib/env";
import { servicePath } from "@/lib/service-paths";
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
        url: "/opengraph-image.jpg",
        width: 1200,
        height: 630,
        alt: `${category.title} — ${site.settings.business_name}`,
      }],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: ["/opengraph-image.jpg"],
    },
  };
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [category, site] = await Promise.all([getCategoryBySlug(slug), getSiteData()]);
  if (!category) notFound();
  const seo = getCategorySeo(category, site.settings);
  const inquiry = `Hello ${site.settings.business_name}, could you confirm the requirements and fees for ${category.title}?`;

  const schedule = formatGroupedHours(site.hours);

  const itemListData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/services/${category.slug}#list`,
    url: `${SITE_URL}/services/${category.slug}`,
    numberOfItems: category.services?.length ?? 0,
    name: `${category.title} in ${seo.location}`,
    description: seo.description,
    itemListElement: (category.services || []).map((service, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: { "@id": `${SITE_URL}${servicePath(category.slug, service.slug)}#service` },
      name: service.title,
      description: service.short_description,
      url: `${SITE_URL}${servicePath(category.slug, service.slug)}`,
    })),
  };

  return (
    <div className="press">
      {!site.isFallback && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListData) }}
      />}
      <StitchHeader settings={site.settings} hours={site.hours} />
      {site.isFallback && <PublicDataNotice />}
      <main id="main-content" className="service-guide">
        <PageHead title={seo.heading} ink="desk"
          trail={<GuideTrail title={seo.heading} path={`/services/${category.slug}`} />}
          figure={category.slug === "printing-photos" ? "printing" : undefined}
          aside={category.slug !== "printing-photos" && (
            <GuideSheet title="Plan your visit" location={seo.location}>
              <address>{site.settings.address}</address>
              {schedule.length > 0 && <dl className="guide-hours">{schedule.map(({ label, time }) => (
                <div key={label}><dt>{label}</dt><dd>{time}</dd></div>
              ))}</dl>}
            </GuideSheet>
          )}
        >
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
            <a className="btn btn--line btn--big" href="#service-links">Explore services <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        </PageHead>
        <GuideServices title="Services in this category" category={category} services={category.services || []} isFallback={site.isFallback} />
        {category.slug === "printing-photos" && (
          <div className="band guide-print-options">
            <nav className="wrap" aria-label="Printing options">
              <Link href="/rates">Printing rates</Link>
              <Link href="/printing">Document printing</Link>
              <Link href="/photocopying">Photocopying</Link>
              <Link href="/photo-printing">Photo prints</Link>
              <Link href="/document-scanning">Scanning</Link>
              <Link href="/lamination-binding">Lamination &amp; binding</Link>
            </nav>
          </div>
        )}
      </main>
      <StitchFooter settings={site.settings} hours={site.hours} />
      <StitchFloatingActions settings={site.settings} whatsappMessage={inquiry} />
    </div>
  );
}
