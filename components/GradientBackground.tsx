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

      const vh = window.innerHeight;
      // Start fading when Insights' top reaches the viewport top.
      const startY = first.getBoundingClientRect().top + window.scrollY;
      // Full-navy by the time FinalCTA is fully in view (its bottom hits viewport bottom).
      const endY = last.getBoundingClientRect().bottom + window.scrollY - vh;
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

  // Keep Insights (progress 0 → ~0.3) in the light zone so its dark-navy text
  // stays readable. FAQ (progress ~0.3 → 0.7) handles the main light → dark
  // transition. FinalCTA (progress 0.7+) is fully dark where white text reads.
  const bgColor = useTransform(
    progress,
    [0, 0.3, 0.7, 1],
    ["#e6edf8", "#c7d6ea", "#1a2a52", "#040d26"],
  );

  return (
    <motion.div
      aria-hidden
      style={{ backgroundColor: bgColor }}
      className="fixed inset-0 -z-10 pointer-events-none"
    />
  );
}
