"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

/**
 * A single fixed background layer that smoothly transitions color as the user
 * scrolls through the Insights → FAQ → FinalCTA sections. Having one shared
 * bg (instead of per-section motion backgrounds) eliminates the visible seam
 * where two adjacent sections used independent scroll-progress values.
 */
export default function GradientBackground() {
  const raw = useMotionValue(0);
  const progress = useSpring(raw, { stiffness: 140, damping: 24, mass: 0.5 });

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const first = document.getElementById("gradient-start");
      const last = document.getElementById("gradient-end");
      if (!first || !last) return;

      const startY = first.getBoundingClientRect().top + window.scrollY;
      const endY = last.getBoundingClientRect().bottom + window.scrollY;
      const span = endY - startY;
      if (span <= 0) return;

      const p = Math.max(0, Math.min(1, (window.scrollY - startY) / span));
      raw.set(p);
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
  }, [raw]);

  // Smooth gradient: white → mid-sky → deep → navy-950.
  const bgColor = useTransform(
    progress,
    [0, 0.33, 0.66, 1],
    ["#e6edf8", "#8aaad9", "#0a1a40", "#040d26"],
  );

  return (
    <motion.div
      aria-hidden
      style={{ backgroundColor: bgColor }}
      className="fixed inset-0 -z-10 pointer-events-none"
    />
  );
}
