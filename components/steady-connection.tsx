"use client";

import { useEffect } from "react";
import { SITE_URL } from "@/lib/env";

/** Turns on public/sw.js, which tries again when the connection drops. Only on the shop's own address. */
export function SteadyConnection() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || window.location.origin !== new URL(SITE_URL).origin) return;
    const start = () => navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
    if (document.readyState === "complete") start();
    else {
      window.addEventListener("load", start, { once: true });
      return () => window.removeEventListener("load", start);
    }
  }, []);

  return null;
}
