"use client";

import { useEffect } from "react";
import { useSetSimTime } from "./SimTimeContext";

/**
 * Global scroll-to-time mapping. Each timeline region is an element with
 * `data-tstart` and `data-tend` attributes (format "HH:MM", HH may exceed
 * 24 to roll into the next day).
 *
 *   - Inside a region: interpolate between its tstart and tend.
 *   - Between two regions: interpolate between prev tend and next tstart
 *     (so scroll gaps advance the clock too).
 *   - Before the first / after the last: clamp to that region's start/end.
 */

const BASE_DATE = new Date(2026, 10, 25, 0, 0, 0);

function parseHM(s: string): number {
  const [h, m] = s.split(":").map((n) => parseInt(n, 10));
  return h * 60 + (m || 0);
}

function minutesToDate(minutes: number): Date {
  return new Date(BASE_DATE.getTime() + minutes * 60_000);
}

export default function TimelineController() {
  const setGlobal = useSetSimTime();

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-tstart]"),
      );
      if (nodes.length === 0) return;

      const scrollY = window.scrollY || window.pageYOffset;
      const ranges = nodes.map((n) => {
        const rect = n.getBoundingClientRect();
        const tholdStr = n.dataset.thold;
        // `data-thold` is a fraction of the section's scroll height at which
        // the clock should reach tend and HOLD. Anything past this scroll
        // point inside the region keeps the clock stuck at tend.
        const thold = tholdStr ? Math.max(0, Math.min(1, parseFloat(tholdStr))) : 1;
        return {
          top: scrollY + rect.top,
          bottom: scrollY + rect.bottom,
          tstart: parseHM(n.dataset.tstart!),
          tend: parseHM(n.dataset.tend!),
          thold,
        };
      });

      if (scrollY < ranges[0].top) {
        setGlobal(minutesToDate(ranges[0].tstart));
        return;
      }
      const last = ranges[ranges.length - 1];
      if (scrollY >= last.bottom) {
        setGlobal(minutesToDate(last.tend));
        return;
      }

      for (let i = 0; i < ranges.length; i++) {
        const r = ranges[i];
        if (scrollY >= r.top && scrollY < r.bottom) {
          const totalSpan = r.bottom - r.top;
          const tspan = totalSpan * r.thold;
          const progress = tspan > 0 ? Math.min(1, (scrollY - r.top) / tspan) : 1;
          setGlobal(minutesToDate(r.tstart + (r.tend - r.tstart) * progress));
          return;
        }
        if (i > 0 && scrollY >= ranges[i - 1].bottom && scrollY < r.top) {
          const prev = ranges[i - 1];
          const span = r.top - prev.bottom;
          const progress = span > 0 ? (scrollY - prev.bottom) / span : 0;
          setGlobal(
            minutesToDate(prev.tend + (r.tstart - prev.tend) * progress),
          );
          return;
        }
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [setGlobal]);

  return null;
}
