"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { sendAnalytics } from "@/lib/send-analytics";

declare global {
  interface Window {
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
    doNotTrack?: string;
  }
}

export function PageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    // Do not dispatch page-view telemetry from Vercel previews or CI hosts.
    // The ingestion route independently enforces the production boundary.
    const canonicalOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://yaqoob-enterprises.vercel.app").origin;
    if (window.location.origin !== canonicalOrigin) return;

    const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
    if (isAdmin) return;

    const params = new URLSearchParams(window.location.search);
    sendAnalytics(JSON.stringify({
      eventName: "page_view",
      pagePath: pathname,
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      utmCampaign: params.get("utm_campaign"),
    }));

    const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-KKW7GFWCYG";
    const deploymentEnv = process.env.NEXT_PUBLIC_DEPLOYMENT_ENV;
    const isProductionDeployment = deploymentEnv
      ? deploymentEnv === "production"
      : process.env.NODE_ENV === "production";
    const privacySignals = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (
      !measurementId ||
      !isProductionDeployment ||
      navigator.doNotTrack === "1" ||
      window.doNotTrack === "1" ||
      privacySignals.globalPrivacyControl
    ) return;

    if (!window.gtag) {
      const dataLayer = (window.dataLayer ??= []);
      window.gtag = (...args) => dataLayer.push(args);
      window.gtag("js", new Date());
      window.gtag("config", measurementId, { send_page_view: false });

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      // Events wait in dataLayer, so the page itself can finish loading first.
      const load = () => document.head.appendChild(script);
      const whenIdle = () => "requestIdleCallback" in window ? window.requestIdleCallback(load) : setTimeout(load, 200);
      if (document.readyState === "complete") whenIdle();
      else window.addEventListener("load", whenIdle, { once: true });
    }

    window.gtag("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [pathname]);

  return null;
}
