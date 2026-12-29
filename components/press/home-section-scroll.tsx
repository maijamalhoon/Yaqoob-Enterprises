"use client";

import { useEffect } from "react";

// Native snapping covers keyboard navigation and the scrollbar.
// Short swipes and individual wheel notches can otherwise snap back to the start.
export function HomeSectionScroll() {
  useEffect(() => {
    const home = document.getElementById("home-page");
    if (!home) return;

    const panels = Array.from(home.querySelectorAll<HTMLElement>(":scope > main > section"));
    const swipeThreshold = 55;
    let touch: { x: number; y: number; scroll: number } | null = null;
    let touchTarget: number | undefined;
    let wheelUntil = 0;

    function destination(start: number, down: boolean) {
      const root = document.documentElement;
      const style = getComputedStyle(root);
      if (style.scrollSnapType === "none") return;

      const header = parseFloat(style.scrollPaddingTop);
      const bottom = root.clientHeight - parseFloat(style.scrollPaddingBottom);
      const visibleHeight = bottom - header;
      const stops = [0];
      for (const [index, panel] of panels.entries()) {
        const rect = panel.getBoundingClientRect();
        const begin = index === 0 ? 0 : rect.top + window.scrollY - header;
        const end = rect.bottom + window.scrollY - bottom;
        if (index > 0) stops.push(begin);
        // Reveal the last rows of long lists or forms before advancing.
        if (end > begin + 24) stops.push(end);
      }
      stops.push(root.scrollHeight - root.clientHeight);

      // Allow for fractional CSS pixels and the collapsing phone toolbar.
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
      if (isControl(event.target)) return;
      if (event.timeStamp < wheelUntil) {
        event.preventDefault();
        wheelUntil = Math.max(wheelUntil, event.timeStamp + 110);
        return;
      }
      const top = destination(window.scrollY, event.deltaY > 0);
      if (top === undefined) return;
      event.preventDefault();
      wheelUntil = event.timeStamp + 450;
      window.scrollTo({ top, behavior: "smooth" });
    }

    function onTouchStart(event: TouchEvent) {
      touch = null;
      // A second swipe can start while the browser is still settling on the last stop.
      const scroll = touchTarget !== undefined && Math.abs(window.scrollY - touchTarget) < swipeThreshold
        ? touchTarget
        : window.scrollY;
      touchTarget = undefined;
      if (event.touches.length !== 1 || isControl(event.target)) return;
      const point = event.touches[0];
      touch = { x: point.clientX, y: point.clientY, scroll };
    }

    function onTouchEnd(event: TouchEvent) {
      const start = touch;
      touch = null;
      if (!start || event.touches.length || (window.visualViewport?.scale ?? 1) !== 1) return;
      const point = event.changedTouches[0];
      const distance = start.y - point.clientY;
      if (Math.abs(distance) < swipeThreshold || Math.abs(distance) < Math.abs(point.clientX - start.x)) return;
      touchTarget = destination(start.scroll, distance > 0);
      if (touchTarget !== undefined) window.scrollTo({ top: touchTarget, behavior: "smooth" });
    }

    home.addEventListener("wheel", onWheel, { passive: false });
    home.addEventListener("touchstart", onTouchStart, { passive: true });
    home.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      home.removeEventListener("wheel", onWheel);
      home.removeEventListener("touchstart", onTouchStart);
      home.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return null;
}
