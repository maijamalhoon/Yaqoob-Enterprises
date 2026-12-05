import { PrintingServiceHero } from "@/components/printing-service-hero";
import styles from "@/components/printing-landing.module.css";
import { PrintingOrderDetails } from "@/components/printing-order-details";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ArrowRight, ChevronDown } from "lucide-react";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFooter } from "@/components/stitch-footer";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { getCurrentBusinessStatus, getSiteData } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import { SHOP_LOCATION } from "@/lib/business-links";
import { serializeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Printing in Akhtar Colony Karachi",
  description:
    "Black-and-white and color printing in Akhtar Colony, Karachi. Bulk school, college, and university notes and assignments at discounted rates.",
  alternates: {
    canonical: `${SITE_URL}/printing`,
  },
  openGraph: {
    title: "Printing Services in Akhtar Colony, Karachi | Yaqoob Enterprises",
    description:
      "School, college and university notes and assignment printing in Akhtar Colony, Karachi. Open 24 hours; ask about bulk rates.",
    url: `${SITE_URL}/printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Printing Services in Akhtar Colony, Karachi | Yaqoob Enterprises",
    description:
      "School, college and university notes and assignment printing in Akhtar Colony, Karachi. Open 24 hours; ask about bulk rates.",
  },
};

const PRINTING_FAQS = [
  {
    q: "Which paper sizes are available?",
    a: "A4, A3 and Legal options are listed in our rates. Confirm the size and paper for your file on WhatsApp.",
  },
  {
    q: "Can I print in colour or double-sided?",
    a: "Yes. Choose black-and-white or colour, and single- or double-sided printing.",
  },
  {
    q: "Can I collect late or request delivery?",
    a: "The shop is open 24 hours. Confirm your ready time or local delivery location and charges on WhatsApp.",
  },
];

export default async function PrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I want to print a document. Here is my requirement: ",
  )}`;
  const pageUrl = `${SITE_URL}/printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Printing", item: pageUrl },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Printing Services in Akhtar Colony, Karachi",
    serviceType: "Laser Printing Services",
    description:
      "Black-and-white and color printing, plus quality bulk notes and assignment printing at discounted rates in Akhtar Colony, Karachi.",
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
    mainEntity: PRINTING_FAQS.map((faq) => ({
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
          title="Printing in Akhtar Colony, Karachi"
          description="B&W and colour printing in Akhtar Colony. Open 24 hours. Send your file on WhatsApp."
          whatsappUrl={whatsappUrl}
        />

        {/* Types of Printing Covered */}
        <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                Print for study, work & everyday life
              </h2>
            </div>

            <div className={styles.tiles}>
              <div className={styles.tile}>
                <h3 className="font-bold text-base text-slate-900 mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E7490]" />
                  <span>Black &amp; white</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Forms, letters and everyday paperwork.
                </p>
              </div>

              <div className={styles.tile}>
                <h3 className="font-bold text-base text-slate-900 mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E7490]" />
                  <span>Color Printing</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Diagrams, certificates and presentations.
                </p>
                <Link
                  href="/color-printing"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] mt-2 hover:underline"
                >
                  <span>Color printing details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className={styles.tile}>
                <h3 className="font-bold text-base text-slate-900 mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E7490]" />
                  <span>Notes &amp; assignments</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Handouts, past papers and study notes.
                </p>
                <Link
                  href="/notes-printing"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] mt-2 hover:underline"
                >
                  <span>Student notes guide</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className={styles.tile}>
                <h3 className="font-bold text-base text-slate-900 mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E7490]" />
                  <span>Projects &amp; reports</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Colour covers, neat stapling and binding.
                </p>
              </div>

              <div className={styles.tile}>
                <h3 className="font-bold text-base text-slate-900 mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E7490]" />
                  <span>Office printing</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Meeting handouts and collated sets.
                </p>
                <Link
                  href="/office-printing"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] mt-2 hover:underline"
                >
                  <span>Office printing details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className={styles.tile}>
                <h3 className="font-bold text-base text-slate-900 mb-1.5 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0E7490]" />
                  <span>Bulk orders</span>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Class packs and larger document runs.
                </p>
                <Link
                  href="/bulk-printing"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0E7490] mt-2 hover:underline"
                >
                  <span>Bulk printing details</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <PrintingOrderDetails />

        {/* FAQs */}
        <section className="py-12 bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Frequently Asked Questions About Printing
              </h2>
            </div>

            <div className="space-y-3">
              {PRINTING_FAQS.map((faq, idx) => (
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
