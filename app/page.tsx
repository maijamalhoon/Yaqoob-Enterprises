import { shopPageTitle } from "@/lib/service-seo";
import type { Metadata } from "next";
import { GoogleReviews } from "@/components/google-reviews";
import { HomeSectionScroll } from "@/components/press/home-section-scroll";
import { LocalBusinessSchema } from "@/components/local-business-schema";
import { PublicDataNotice } from "@/components/public-data-notice";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchHeader } from "@/components/stitch-header";
import { StitchHero } from "@/components/stitch-hero";
import { StitchQuickRequest } from "@/components/stitch-quick-request";
import { RatesPreview } from "@/components/rates-preview";
import { CounterServices, StitchServices } from "@/components/stitch-services";
import { StitchVisitShop } from "@/components/stitch-visit-shop";
import { businessLocationLabel } from "@/lib/business-display";
import { getSiteData } from "@/lib/data";
import { SITE_URL, SUPABASE_URL } from "@/lib/env";
import { ratePrice } from "@/lib/rate-list";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  const title = shopPageTitle(settings);
  const description = `A4 prints ${ratePrice("A4 Print")}, photocopies ${ratePrice("A4 Photocopy")} and eight passport photos ${ratePrice("Passport Size Photos (Set of 8)")} in Akhtar Colony, Karachi. Send files on WhatsApp for pickup or delivery.`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: SITE_URL,
    },
    openGraph: {
      title,
      description,
      url: SITE_URL,
      siteName: settings.business_name,
      locale: "en_PK",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function HomePage() {
  const { settings, hours, categories, coverage, gallery, services, isFallback } = await getSiteData();
  const featuredImage = gallery.find((image) => image.is_featured && image.media_kind === "real");
  const imageUrl = featuredImage
    ? `${SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/shop-media/${featuredImage.storage_path}`
    : "/images/karachi-print-study.webp";
  const locationLabel = businessLocationLabel(settings.address);

  return (
    <div id="home-page" className="press">
      <HomeSectionScroll />
      <LocalBusinessSchema
        settings={settings}
        hours={hours}
        coverage={coverage}
        categories={categories}
        imageUrl={imageUrl}
        isFallback={isFallback}
      />

      <StitchHeader settings={settings} hours={hours} />
      {isFallback && <PublicDataNotice />}

      <main id="main-content">
        <StitchHero
          settings={settings}
          locationLabel={locationLabel}
        />
        <StitchServices />
        <RatesPreview settings={settings} />
        <GoogleReviews />
        <CounterServices categories={categories} />
        <section className="band band--desk get-in-touch" aria-label="Contact Yaqoob Enterprises">
          <div className="wrap">
            <StitchVisitShop settings={settings} hours={hours} gallery={gallery} locationLabel={locationLabel} />
            <StitchQuickRequest
              settings={settings}
              serviceOptions={services
                .filter((s) => s.whatsapp_request && (s.status === "active" || s.status === "appointment_only" || isFallback))
                .map((s) => s.title)}
            />
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} hours={hours} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
