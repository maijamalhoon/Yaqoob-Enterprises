import { PrintingOrderDetails } from "@/components/printing-order-details";
import styles from "@/components/printing-landing.module.css";
import { PrintingServiceHero } from "@/components/printing-service-hero";
import type { Metadata } from "next";
import {
  Layers,
  CheckCircle2,
  Building2,
  GraduationCap,
  Users,
  Briefcase,
  ChevronDown,
} from "lucide-react";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { getCurrentBusinessStatus, getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { SHOP_LOCATION } from "@/lib/business-links";
import { serializeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Bulk Printing & Photocopying in Karachi",
  description:
    "Quality bulk printing and photocopying in Akhtar Colony, Karachi. Discounted rates for school, college, and university notes and assignments.",
  alternates: {
    canonical: `${SITE_URL}/bulk-printing`,
  },
  openGraph: {
    title: "Bulk Printing & Copying in Karachi | Yaqoob Enterprises",
    description:
      "Bulk notes and assignment printing for schools, colleges, and universities at discounted rates compared with market prices.",
    url: `${SITE_URL}/bulk-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bulk Printing & Copying in Karachi | Yaqoob Enterprises",
    description:
      "Quality bulk printing and photocopying in Akhtar Colony, Karachi, at discounted rates.",
  },
};

const BULK_FAQS = [
  {
    q: "Why should customers contact you before visiting for bulk orders?",
    a: "Send your file, quantity, and print options on WhatsApp. We will confirm the rate and pickup time before you visit.",
  },
  {
    q: "What counts as a bulk printing or photocopying order?",
    a: "Bulk orders include notes, assignments, handouts, and office documents. Send us the quantity and we will confirm the price.",
  },
  {
    q: "How do you calculate bulk pricing?",
    a: "Bulk rates are discounted compared with market prices. The final quote depends on quantity and print options; we confirm it before printing.",
  },
  {
    q: "How can I collect a bulk order?",
    a: "Message us to confirm the pickup time. You can also ask whether delivery is available for your location.",
  },
];

export default async function BulkPrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I have a bulk printing / photocopying requirement. Total pages and details: ",
  )}`;
  const pageUrl = `${SITE_URL}/bulk-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Bulk Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Bulk Printing & Bulk Photocopy in Akhtar Colony, Karachi",
    serviceType: "Commercial Volume Printing",
    description:
      "Quality bulk printing and photocopying for schools, colleges, and universities in Akhtar Colony, Karachi, at discounted rates.",
    url: pageUrl,
    provider: {
      "@type": "LocalBusiness",
      name: settings.business_name,
      telephone: phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: settings.address,
        addressLocality: "Karachi",
        addressRegion: "Sindh",
        postalCode: SHOP_LOCATION.postalCode,
        addressCountry: "PK",
      },
    },
    areaServed: {
      "@type": "Place",
      name: "Akhtar Colony, Karachi",
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: BULK_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <div className="public-site public-site--service-landing min-h-screen bg-white text-slate-900 pb-20 md:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbsSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />

      <StitchHeader settings={settings} statusText={statusText} />

      <main id="main-content">
        {/* Page Hero */}
        <PrintingServiceHero
          settings={settings}
          title="Bulk printing & photocopying"
          description="Class packs, office documents and complete sets. Share your file, quantity and deadline for a quote."
          whatsappUrl={whatsappUrl}
          variant="bulk"
          artworkLabel="Bulk orders"
          actionLabel="Get a bulk quote"
        />

        {/* Target Audience */}
        <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                Print more, keep it organised
              </h2>
            </div>

            <div className={styles.tiles}>
              <div className={styles.tile}>
                <Building2 className="w-8 h-8 text-[#0E7490] mb-3" />
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Office documents
                </h3>
              </div>

              <div className={styles.tile}>
                <GraduationCap className="w-8 h-8 text-[#0E7490] mb-3" />
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  School &amp; coaching packs
                </h3>
              </div>

              <div className={styles.tile}>
                <Users className="w-8 h-8 text-[#0E7490] mb-3" />
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  College &amp; university
                </h3>
              </div>

              <div className={styles.tile}>
                <Briefcase className="w-8 h-8 text-[#0E7490] mb-3" />
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Organisation handouts
                </h3>
              </div>

              <div className={styles.tile}>
                <CheckCircle2 className="w-8 h-8 text-[#0E7490] mb-3" />
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Large student projects
                </h3>
              </div>

              <div className={styles.tile}>
                <Layers className="w-8 h-8 text-[#0E7490] mb-3" />
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Complete document sets
                </h3>
              </div>
            </div>
          </div>
        </section>

        <PrintingOrderDetails currentPath="/bulk-printing" />

        {/* FAQs */}
        <section className="py-12 bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Bulk order questions
              </h2>
            </div>

            <div className="space-y-3">
              {BULK_FAQS.map((faq, idx) => (
                <details
                  key={idx}
                  className="group bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm"
                >
                  <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-slate-900 text-sm sm:text-base">
                    <span>{faq.q}</span>
                    <span className="ml-4 shrink-0 w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 group-open:bg-slate-900 group-open:text-white transition">
                      <ChevronDown className="w-4 h-4 transition-transform duration-200 group-open:rotate-180" />
                    </span>
                  </summary>
                  <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <StitchFooter settings={settings} statusText={statusText} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
