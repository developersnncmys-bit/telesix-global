"use client";

import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { createContext, useContext, useRef } from "react";

type ThemeValues = {
  bgColor: MotionValue<string>;
  textStrong: MotionValue<string>;
  textAccent: MotionValue<string>;
  textMuted: MotionValue<string>;
  textFaint: MotionValue<string>;
  divider: MotionValue<string>;
  dotsLightOpacity: MotionValue<number>;
  dotsDarkOpacity: MotionValue<number>;
};

const SharedLightDarkContext = createContext<ThemeValues | null>(null);

/* Wraps a block of sections (Insights + FAQ + ...). The provider's own ref
   sits where the first child section begins, so useScroll with
   offset ["start start", "end start"] gives progress 0 right as the first
   section's top reaches the viewport top. All children share the same
   light → dark snap at that moment. */
export function SharedLightDarkProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Crossfade window right at the moment the first section's top crosses the
  // viewport top. Widened so the light → dark transition eases in gradually
  // instead of snapping.
  const SNAP: [number, number] = [0, 0.1];

  const bgColor = useTransform(scrollYProgress, SNAP, ["#e6edf8", "#040d26"]);
  const textStrong = useTransform(scrollYProgress, SNAP, ["#040d26", "#ffffff"]);
  const textAccent = useTransform(scrollYProgress, SNAP, ["#1e77ff", "rgba(143,182,255,0.8)"]);
  const textMuted = useTransform(scrollYProgress, SNAP, ["rgba(4,13,38,0.55)", "rgba(255,255,255,0.55)"]);
  const textFaint = useTransform(scrollYProgress, SNAP, ["rgba(4,13,38,0.4)", "rgba(255,255,255,0.4)"]);
  const divider = useTransform(scrollYProgress, SNAP, ["rgba(4,13,38,0.12)", "rgba(255,255,255,0.1)"]);
  const dotsLightOpacity = useTransform(scrollYProgress, SNAP, [0.7, 0]);
  const dotsDarkOpacity = useTransform(scrollYProgress, SNAP, [0, 0.7]);

  const value: ThemeValues = {
    bgColor,
    textStrong,
    textAccent,
    textMuted,
    textFaint,
    divider,
    dotsLightOpacity,
    dotsDarkOpacity,
  };

  return (
    <SharedLightDarkContext.Provider value={value}>
      <motion.div
        ref={ref}
        style={{ backgroundColor: bgColor }}
        className="relative isolate"
      >
        {children}
      </motion.div>
    </SharedLightDarkContext.Provider>
  );
}

export function useSharedLightDark(): ThemeValues | null {
  return useContext(SharedLightDarkContext);
}
