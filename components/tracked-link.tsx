"use client";

import { sendAnalytics } from "@/lib/send-analytics";
import type { AnchorHTMLAttributes, ReactNode } from "react";

export function TrackedLink({
  eventName,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { eventName: string; children: ReactNode }) {
  const track = () => {
    const params = new URLSearchParams(window.location.search);
    const payload = JSON.stringify({
      eventName,
      pagePath: window.location.pathname,
      utmSource: params.get("utm_source"),
      utmMedium: params.get("utm_medium"),
      utmCampaign: params.get("utm_campaign"),
    });

    sendAnalytics(payload);
  };

  return (
    <a {...props} onClick={track}>
      {children}
    </a>
  );
}
