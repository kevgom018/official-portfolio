"use client";

import { useEffect, useState } from "react";
import { waypoints } from "@/lib/data";

// Shared by the spine (left rail) and the top nav so both always agree on
// which section you're in.

/** A waypoint counts as reached once scroll is within this many px of its stop. */
const ARRIVAL_TOLERANCE = 2;

/**
 * Scroll offset at which each waypoint is reached, i.e. where clicking its link
 * lands. Mirrors Lenis' anchor math: element top − scroll-margin −
 * scroll-padding, clamped to the scrollable range.
 */
export function measureStops(): number[] {
  const root = document.documentElement;
  const maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
  const scrollPadding =
    Number.parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;

  return waypoints.map((w) => {
    const el = document.getElementById(w.id);
    if (!el) return maxScroll;
    const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const top =
      el.getBoundingClientRect().top + window.scrollY - margin - scrollPadding;
    return Math.min(Math.max(top, 0), maxScroll);
  });
}

/** Index of the last waypoint reached at scroll offset `y`, or -1 (still in the hero). */
export function activeIndexAt(stops: number[], y: number): number {
  let current = -1;
  for (let i = 0; i < stops.length; i++) {
    if (y >= stops[i] - ARRIVAL_TOLERANCE) current = i;
  }
  return current;
}

/**
 * Calls `onChange` on scroll, and `onLayout` (then `onChange`) whenever the page
 * layout may have moved the stops: resize, content reflow, web fonts loading.
 */
export function watchScrollAndLayout(
  onLayout: () => void,
  onChange: () => void,
) {
  const refresh = () => {
    onLayout();
    onChange();
  };
  refresh();
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", refresh);
  const ro = new ResizeObserver(refresh);
  ro.observe(document.body);
  document.fonts?.ready.then(refresh);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", refresh);
    ro.disconnect();
  };
}

/** Index into `waypoints` of the section currently in view, or -1 in the hero. */
export function useActiveWaypoint(): number {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let stops: number[] = [];
    return watchScrollAndLayout(
      () => {
        stops = measureStops();
      },
      () => setActive(activeIndexAt(stops, window.scrollY)),
    );
  }, []);

  return active;
}
