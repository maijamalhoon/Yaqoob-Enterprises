import Link from "next/link";
import styles from "@/components/printing-landing.module.css";
import { PrintingServiceHero } from "@/components/printing-service-hero";
import type { Metadata } from "next";
import {
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Sparkles,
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
  title: "Passport Photos in Karachi",
  description:
    "Passport-size photos with white or blue backgrounds in Akhtar Colony, Karachi. Photo printing for forms, documents, and personal use.",
  alternates: {
    canonical: `${SITE_URL}/photo-printing`,
  },
  openGraph: {
    title: "Photo Printing & Passport Size Photos Karachi | Yaqoob Enterprises",
    description:
      "Passport-size photos with white or blue backgrounds and standard photo prints in Akhtar Colony, Karachi.",
    url: `${SITE_URL}/photo-printing`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Photo Printing & Passport Size Photos Karachi | Yaqoob Enterprises",
    description:
      "Passport-size photos with white or blue backgrounds in Akhtar Colony, Karachi.",
  },
};

const PHOTO_FAQS = [
  {
    q: "Can I send an existing portrait on WhatsApp?",
    a: "Send a clear portrait and the required size on WhatsApp. Ask us to confirm the photo and timing before visiting.",
  },
  {
    q: "Do you provide both white and blue background options?",
    a: "Yes. Pakistani CNIC and passport renewals generally require a white background, while certain school admissions, visa forms, and licenses specify a blue background. We format your photos to meet the exact specification.",
  },
  {
    q: "Can I send an existing phone picture on WhatsApp for passport photo printing?",
    a: "Yes! If you already have a well-lit, front-facing portrait on your smartphone, you can send it to us via WhatsApp at +92 349 2568864. We will digitally replace the background with clean white or blue, adjust the aspect ratio, and print the sheets.",
  },
  {
    q: "Do you offer standard high-resolution photo prints for memories or frames?",
    a: "Yes. In addition to ID and passport photos, we produce standard photo prints on glossy and semi-gloss photo media for personal frames, certificates, and memory albums.",
  },
];

export default async function PhotoPrintingPage() {
  const { settings, hours } = await getSiteData();
  const statusText = getCurrentBusinessStatus(hours);
  const phone = settings.phone_e164 || "+923492568864";
  const whatsappUrl = `https://wa.me/${(settings.whatsapp_e164 || phone).replace(/\+/g, "")}?text=${encodeURIComponent(
    "Hello Yaqoob Enterprises, I need passport-size photos / photo printing. Details: ",
  )}`;
  const pageUrl = `${SITE_URL}/photo-printing`;

  const breadcrumbsSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Photo Printing",
        item: pageUrl,
      },
    ],
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Photo Printing & Passport Photos in Akhtar Colony, Karachi",
    serviceType: "Passport and Photo Printing",
    description:
      "Urgent passport-size photos and high-resolution photo printing in Akhtar Colony, Karachi.",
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
    mainEntity: PHOTO_FAQS.map((faq) => ({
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
          title="Passport photos & photo prints"
          description="White or blue backgrounds, photo sheets and standard prints. Share your required size before ordering."
          whatsappUrl={whatsappUrl}
          variant="photo"
          artworkLabel="Photo prints"
          actionLabel="Ask about photos"
        />

        {/* Services Grid */}
        <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                Choose your photo format
              </h2>
            </div>

            <div className={styles.tiles}>
              <div className={styles.tile}>
                <div className={styles.icon}>
                  <Camera className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  White background
                </h3>
              </div>

              <div className={styles.tile}>
                <div className={styles.icon}>
                  <Camera className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Blue background
                </h3>
              </div>

              <div className={styles.tile}>
                <div className={styles.icon}>
                  <ImageIcon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Photo prints
                </h3>
              </div>

              <div className={styles.tile}>
                <div className={styles.icon}>
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Background editing
                </h3>
              </div>

              <div className={styles.tile}>
                <div className={styles.icon}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900 mb-1">
                  Photo sheets
                </h3>
              </div>
            </div>
          </div>
        </section>

        <nav
          className={`public-container ${styles.links}`}
          aria-label="Photo printing options"
        >
          <Link href="/rates">Photo sizes &amp; rates</Link>
          <Link href="/contact">Shop &amp; delivery</Link>
        </nav>

        {/* FAQs */}
        <section className="py-12 bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Photo printing questions
              </h2>
            </div>

            <div className="space-y-3">
              {PHOTO_FAQS.map((faq, idx) => (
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
