"use client";

import { useEffect } from "react";

// Touch devices use native scrolling, including momentum and direction changes.
export function HomeSectionScroll() {
  useEffect(() => {
    const home = document.getElementById("home-page");
    if (!home) return;

    const panels = Array.from(home.querySelectorAll<HTMLElement>(":scope > main > section"));
    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let wheelUntil = 0;
    let wheelDirection = 0;
    let lastWheel = 0;
    let wheelIntent = 0;

    function destination(start: number, down: boolean) {
      const root = document.documentElement;
      const style = getComputedStyle(root);
      if (style.scrollSnapType === "none") return;

      const scroll = window.scrollY;
      const header = parseFloat(style.scrollPaddingTop);
      const bottom = root.clientHeight - parseFloat(style.scrollPaddingBottom);
      const visibleHeight = bottom - header;
      if (!(visibleHeight > 0)) return;
      const stops = [0];
      for (const [index, panel] of panels.entries()) {
        const rect = panel.getBoundingClientRect();
        const begin = index === 0 ? 0 : rect.top + scroll - header;
        const end = rect.bottom + scroll - bottom;
        if (index > 0) stops.push(begin);
        // Reveal the last rows of long lists or forms before advancing.
        if (end > begin + 24) stops.push(end);
      }
      stops.push(root.scrollHeight - root.clientHeight);

      // Allow for fractional CSS pixels.
      const next = down
        ? stops.find((offset) => offset > start + 3)
        : stops.reverse().find((offset) => offset < start - 3);
      if (next === undefined) return;
      if (Math.abs(next - start) <= visibleHeight + 24) return next;
      return start + (down ? visibleHeight : -visibleHeight);
    }

    function isControl(target: EventTarget | null) {
      return target instanceof Element && target.closest("textarea, input, select, #mobileDrawer");
    }

    function onWheel(event: WheelEvent) {
      if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey ||
          Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      if (isControl(event.target) || document.activeElement?.matches("textarea, input:not([type=radio]), select")) return;

      // Ignore trackpad momentum, but don't keep extending the lock while
      // someone turns the wheel. A deliberate reversal should work immediately.
      const direction = Math.sign(event.deltaY);
      const sameDirection = direction === wheelDirection;
      const continuing = sameDirection && event.timeStamp - lastWheel < 110;
      lastWheel = event.timeStamp;
      wheelDirection = direction;
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL;
      if (sameDirection && event.timeStamp < wheelUntil) {
        event.preventDefault();
        return;
      }
      if (!continuing) wheelUntil = 0;
      if (pixels) {
        const delta = Math.abs(event.deltaY);
        wheelIntent = continuing ? wheelIntent + delta : delta;
        const threshold = wheelUntil > 0 && delta < 8 ? 55 : 12;
        if (wheelIntent < threshold) {
          event.preventDefault();
          return;
        }
      }
      wheelIntent = 0;
      const top = destination(window.scrollY, direction > 0);
      if (top === undefined) return;
      event.preventDefault();
      wheelUntil = event.timeStamp + 450;
      window.scrollTo({ top, behavior: "smooth" });
    }

    const updateMotion = () => {
      if (motion.matches) {
        home.addEventListener("wheel", onWheel, { passive: false });
      } else {
        home.removeEventListener("wheel", onWheel);
        wheelUntil = 0;
      }
    };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    return () => {
      motion.removeEventListener("change", updateMotion);
      home.removeEventListener("wheel", onWheel);
    };
  }, []);

  return null;
}
