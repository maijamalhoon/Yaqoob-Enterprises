"use client";

import { useSyncExternalStore } from "react";
import { formatGroupedHours, getCurrentBusinessStatus } from "@/lib/business-hours";
import type { BusinessHour } from "@/lib/types";

// Cached pages can be served hours after rendering. Show the published schedule
// until the browser has checked the current time in Karachi.
function subscribe(refresh: () => void) {
  let timer: number;
  const tick = () => {
    refresh();
    timer = window.setTimeout(tick, 60_000 - Date.now() % 60_000);
  };
  timer = window.setTimeout(tick, 60_000 - Date.now() % 60_000);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function ShopStatus({ hours }: { hours: BusinessHour[] }) {
  const status = useSyncExternalStore(subscribe, () => getCurrentBusinessStatus(hours), () => "");
  const schedule = formatGroupedHours(hours);
  const open = status.startsWith("Open now");

  if (!hours.length) return <span>Check hours on WhatsApp</span>;
  if (schedule.length !== 1 || schedule[0].time === "Closed") {
    return <span>{status || "See opening hours"}</span>;
  }
  const daily = schedule[0].time.replaceAll(":00 ", " ").replace("–", " – ");
  return (
    <span className="shop-status">
      {status && <strong data-open={open}>{open ? "Open now" : "Closed now"}</strong>}
      <span>Daily, {daily}</span>
    </span>
  );
}
