import type { Metadata } from "next";
import { StitchFooter } from "@/components/stitch-footer";
import { PageHead } from "@/components/press/page-head";
import { StitchHeader } from "@/components/stitch-header";
import { StitchFloatingActions } from "@/components/stitch-floating-actions";
import { getSiteData } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteData();
  const description = `How ${settings.business_name} handles the files you send for printing, your messages and your website visits.`;
  const socialTitle = `Privacy | ${settings.business_name}`;

  return {
    title: "Privacy",
    description,
    alternates: { canonical: "/privacy" },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: settings.business_name,
      url: "/privacy",
      title: socialTitle,
      description,
      images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: `${settings.business_name} privacy information` }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: ["/opengraph-image.jpg"],
    },
  };
}

export default async function PrivacyPage() {
  const { settings, hours } = await getSiteData();
  return (
    <div className="press">
      <StitchHeader settings={settings} hours={hours} />
      <main id="main-content">
        <PageHead title="Privacy" ink="desk" />
        <section className="band"><article className="wrap prose-press">
          <h2 id="your-files">Files you send us</h2><p>We delete your files after printing, ID card copies too. Your own WhatsApp chat keeps the file until you delete it there.</p>
          <h2>What to keep private</h2><p>Never send us passwords, PINs or one-time codes. Send ID documents only when the job needs them.</p>
          <h2>Visits to this website</h2><p>We count page views and taps on our contact buttons, with our own counter and Google Analytics 4. We may see your city or country, but not your exact location or full IP address. We do not use advertising trackers.</p>
          <h2>Cookies</h2><p>Our counter may keep a random <code>ye_session</code> cookie for up to 12 months, stored with us only in scrambled form. Cookies that remember which campaign or link brought you here last up to 30 days. Google Analytics may set its own. None of them hold your name, phone number or email.</p>
          <p>Is Do Not Track or Global Privacy Control on in your browser? Then neither counter records your visit.</p>
          <h2>Other services</h2><p>WhatsApp, Google Maps, Google Analytics and your phone company have their own privacy policies.</p>
        </article></section>
      </main>
      <StitchFooter settings={settings} />
      <StitchFloatingActions settings={settings} />
    </div>
  );
}
