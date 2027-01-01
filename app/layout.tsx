import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./stitch.css";
import "./press.css";
import "./storefront.css";
import { PageTracker } from "@/components/page-tracker";
import { SteadyConnection } from "@/components/steady-connection";
import { SITE_URL } from "@/lib/env";

// Public pages: Inter, served from our own domain.
const pressFont = localFont({
  src: "./fonts/inter-latin.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-press",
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
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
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
    // Google Search shows a PNG or ICO, not an SVG, and wants an address that stays the same.
    icons: {
      icon: [
        { url: "/favicon-192.png", type: "image/png", sizes: "192x192" },
        { url: "/favicon.ico", sizes: "48x48" },
      ],
      apple: "/icons/icon-192.png",
    },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-PK" data-scroll-behavior="smooth">
      <body id="page-top" className={`${pressFont.variable} ${bodyFont.variable} ${headingFont.variable}`}>
        {/* Netlify adds its own toolbar to a test copy. Our security rules block it, which would leave a grey box. */}
        {process.env.NEXT_PUBLIC_DEPLOYMENT_ENV === "preview" && <style>{"[data-netlify-deploy-id]{display:none!important}"}</style>}
        <PageTracker />
        <SteadyConnection />
        {children}
      </body>
    </html>
  );
}
