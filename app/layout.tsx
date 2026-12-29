import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./brand.css";
import "./design-system.css";
import "./admin-shell.css";
import "./global-polish.css";
import "./responsive.css";
import "./skeleton.css";
import "./stitch.css";
import "./typography.css";
import "./press.css";
import "./storefront.css";
import { PageTracker } from "@/components/page-tracker";
import { SITE_URL } from "@/lib/env";

// Public pages: Inter, served from our own domain.
const pressFont = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-press",
});

const editorialFont = localFont({
  src: "./fonts/instrument-serif-italic.woff",
  weight: "400",
  style: "italic",
  display: "swap",
  preload: false,
  variable: "--font-editorial",
});

// Admin only, so these are not preloaded on public pages.
const bodyFont = Inter({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});

const headingFont = Manrope({
  preload: false,
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heading",
});

const homeTitle = "Yaqoob Enterprises | Printing & Photocopy, Karachi";
const description = "Printing, photocopying, passport photos and document services in Akhtar Colony, Karachi. Check rates and request a quote from Yaqoob Enterprises.";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    applicationName: "Yaqoob Enterprises",
    title: {
      default: homeTitle,
      template: "%s | Yaqoob Enterprises",
    },
    description,
    alternates: { canonical: "/" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
    verification: {
      google: "W-UmHqy2sJyd2xbsdPdPeqJLOhLS2cf_aszWJf15aMk",
    },
    openGraph: {
      type: "website",
      locale: "en_PK",
      siteName: "Yaqoob Enterprises",
      url: "/",
      title: homeTitle,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: homeTitle,
      description,
    },
    manifest: "/manifest.webmanifest",
    icons: { icon: { url: "/icon.svg", type: "image/svg+xml", sizes: "any" }, apple: "/icons/icon-192.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body id="page-top" className={`${pressFont.variable} ${editorialFont.variable} ${bodyFont.variable} ${headingFont.variable}`}>
        <PageTracker />
        {children}
      </body>
    </html>
  );
}
