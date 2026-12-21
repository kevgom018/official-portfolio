"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { waypoints } from "@/lib/data";
import {
  activeIndexAt,
  measureStops,
  watchScrollAndLayout,
} from "@/lib/waypoint-stops";

type Geometry = {
  /** Scroll offset at which each waypoint is reached — where a click lands. */
  stops: number[];
  /** Vertical centre of each dot, in px from the top of the rail. */
  dots: number[];
};

export function Spine() {
  const railRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rawY = useMotionValue(0);
  const railHeight = useMotionValue(1);
  const markerY = useSpring(rawY, { stiffness: 90, damping: 24 });
  const markerTop = useTransform(markerY, (v) => `${v}px`);
  const fill = useTransform([markerY, railHeight], ([y, h]) =>
    (h as number) > 0 ? (y as number) / (h as number) : 0,
  );
  const [active, setActive] = useState(-1);

  useEffect(() => {
    let geometry: Geometry | null = null;

    const measure = () => {
      const rail = railRef.current;
      if (!rail) return;
      const railRect = rail.getBoundingClientRect();
      const dots = waypoints.map((_, i) => {
        const dot = dotRefs.current[i];
        if (!dot) return 0;
        const r = dot.getBoundingClientRect();
        return r.top + r.height / 2 - railRect.top;
      });
      railHeight.set(railRect.height);
      geometry = { stops: measureStops(), dots };
    };

    // Piecewise-linear map from scroll offset to rail position: the marker
    // sits exactly on dot i at stop i and travels evenly between neighbours.
    const update = () => {
      if (!geometry) return;
      const { stops, dots } = geometry;
      const y = window.scrollY;
      const last = stops.length - 1;

      let pos: number;
      if (y <= stops[0]) {
        pos = stops[0] > 0 ? (y / stops[0]) * dots[0] : dots[0];
      } else if (y >= stops[last]) {
        pos = dots[last];
      } else {
        let i = 0;
        while (i < last - 1 && y >= stops[i + 1]) i++;
        const span = stops[i + 1] - stops[i];
        const t = span > 0 ? (y - stops[i]) / span : 1;
        pos = dots[i] + t * (dots[i + 1] - dots[i]);
      }
      rawY.set(pos);
      setActive(activeIndexAt(stops, y));
    };

    return watchScrollAndLayout(measure, update);
  }, [rawY, railHeight]);

  return (
    <nav
      aria-label="Waypoints"
      className="fixed left-7 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
    >
      <div ref={railRef} className="relative h-[44vh]">
        <div className="absolute inset-y-0 left-1 w-px bg-line" />
        <motion.div
          className="absolute left-1 top-0 w-px origin-top bg-accent"
          style={{ height: "100%", scaleY: fill }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute left-1 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-accent"
          style={{ top: markerTop }}
        />
        <div className="relative flex h-full flex-col justify-between">
          {waypoints.map((w, i) => (
            <a
              key={w.id}
              href={`/#${w.id}`}
              aria-current={active === i ? "location" : undefined}
              className="group relative flex items-center gap-3 py-1"
            >
              <span
                ref={(el) => {
                  dotRefs.current[i] = el;
                }}
                className={`h-2 w-2 rounded-full border transition-colors duration-300 ${
                  active === i
                    ? "border-accent bg-accent"
                    : "border-line-strong bg-bg group-hover:border-accent"
                }`}
              />
              <span
                className={`telemetry transition-colors duration-300 ${
                  active === i ? "text-accent" : "text-fg3"
                }`}
              >
                {w.index}
              </span>
              <span className="telemetry pointer-events-none absolute left-12 whitespace-nowrap rounded-full border border-line bg-surface px-3 py-1.5 text-fg2 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {w.label}
              </span>
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
