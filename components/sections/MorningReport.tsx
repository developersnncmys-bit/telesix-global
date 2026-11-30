"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { useSimTime } from "../SimTimeContext";
import WorldMapBackground from "../WorldMapBackground";

export default function MorningReport() {
  const now = useSimTime();
  const nyHour12 = ((now.getHours() + 11) % 12) + 1;
  const nyMm = now.getMinutes().toString().padStart(2, "0");
  const nyAmPm = now.getHours() >= 12 ? "PM" : "AM";

  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setP(v));

  // Dashboard fill is scroll-driven. Fills slowly over almost the entire
  // visible scroll window so it only hits 100% right before the laptop
  // starts to lift out — matches sim time ~8:30 AM at section end.
  const fill = Math.max(0, Math.min(1, (p - 0.05) / 0.9));
  const handled = Math.round(1284 * fill);
  const resolved = Math.round(61 * fill);
  const first = Math.round(38 * fill);
  const satRaw = Math.round(47 * fill); // /10

  const bars = [
    0.4, 0.75, 0.55, 0.3, 0.42, 0.85, 0.5, 0.65, 0.95, 0.72, 0.48, 0.8, 0.55, 0.68, 0.9, 0.38, 0.6,
    0.75, 0.45, 0.88,
  ];

  // Donut fills from 0% to 61% as the sim-time `fill` progresses.
  const donutOffset = 301.6 * (1 - 0.61 * fill);

  // Background crossfades from dark navy → light near-white.
  const bgColor = useTransform(
    scrollYProgress,
    [0, 0.2, 0.55, 1],
    ["#040d26", "#0f1f4a", "#c9d7ec", "#e6edf8"],
  );
  const darkDotsOpacity = useTransform(scrollYProgress, [0, 0.35, 0.55], [0.7, 0.4, 0]);
  const lightDotsOpacity = useTransform(scrollYProgress, [0.4, 0.6, 1], [0, 0.4, 0.7]);
  // Soft cyan/blue halo glow — strongest while the background is dark navy,
  // fades out as the background transitions to light.
  const haloOpacity = useTransform(scrollYProgress, [0, 0.15, 0.4, 0.55], [0.9, 1, 0.5, 0]);

  // Content enters quickly at scroll start so the clock reads ~6:09 AM when
  // the user first sees it (not ~6:24). Animations compressed to the first ~6%.
  const headOpacity = useTransform(scrollYProgress, [0, 0.04, 0.85, 0.95], [0, 1, 1, 0]);
  const headY = useTransform(scrollYProgress, [0, 0.04], [20, 0]);

  // Heading text colours crossfade with the background so they stay readable
  // the whole way through: WHITE on the dark-navy start, NAVY on the light end.
  const headColor = useTransform(
    scrollYProgress,
    [0, 0.2, 0.55, 1],
    ["#ffffff", "#e6edf8", "#1a2a52", "#040d26"],
  );
  const headAccentColor = useTransform(
    scrollYProgress,
    [0, 0.2, 0.55, 1],
    ["#8fb6ff", "#8fb6ff", "#4788f0", "#1e77ff"],
  );
  const eyebrowColor = useTransform(
    scrollYProgress,
    [0, 0.2, 0.55, 1],
    ["rgba(255,255,255,0.55)", "rgba(230,237,248,0.55)", "rgba(26,42,82,0.55)", "rgba(4,13,38,0.55)"],
  );

  // Laptop rises quickly, holds through the long dashboard reveal, then lifts
  // out in the final 4% of scroll (after the chart is fully populated).
  const laptopY = useTransform(
    scrollYProgress,
    [0, 0.04, 0.96, 1],
    [280, -20, -20, -540],
  );
  const laptopScale = useTransform(scrollYProgress, [0, 0.04, 0.97, 1], [0.95, 1, 1, 1.04]);
  // 3D tilt — strong trapezoid at entry, flattens quickly as it docks.
  const laptopRotateX = useTransform(
    scrollYProgress,
    [0, 0.04, 0.96, 1],
    [46, 0, 0, -8],
  );

  return (
    <section id="light-zone" ref={ref} className="relative" style={{ height: "700vh" }}>
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Animated background */}
        <motion.div style={{ backgroundColor: bgColor }} className="absolute inset-0" />
        {/* Soft radial halo glow — brightest in dark phase, fades to light phase */}
        <motion.div
          style={{ opacity: haloOpacity }}
          className="absolute inset-0 pointer-events-none"
        >
          <div className="absolute inset-[-20%] bg-[radial-gradient(circle_at_50%_30%,rgba(60,140,255,0.15),rgba(30,80,200,0.05)_40%,rgba(10,26,64,0)_65%)] blur-3xl" />
          <div className="absolute inset-[-10%] bg-[radial-gradient(circle_at_50%_45%,rgba(100,180,255,0.06),rgba(10,26,64,0)_55%)] blur-2xl" />
        </motion.div>
        <motion.div style={{ opacity: darkDotsOpacity }} className="absolute inset-0">
          <WorldMapBackground className="absolute inset-0 w-full h-full" />
        </motion.div>
        <motion.div style={{ opacity: lightDotsOpacity }} className="absolute inset-0">
          <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.055} />
        </motion.div>

        {/* Heading pinned at top, fades in with the background lightening */}
        <motion.div
          style={{ opacity: headOpacity, y: headY }}
          className="absolute inset-x-0 top-[12vh] text-center px-6"
        >
          <motion.div
            style={{ color: eyebrowColor }}
            className="uppercase tracking-[0.22em] text-[11px] font-medium mb-2"
          >
            New York · {nyHour12}:{nyMm} {nyAmPm}
          </motion.div>
          <motion.h2
            style={{ color: headColor }}
            className="headline text-[42px] md:text-[64px]"
          >
            Your morning starts with a report,
            <br />
            <motion.span style={{ color: headAccentColor }} className="font-light">
              not a backlog.
            </motion.span>
          </motion.h2>
        </motion.div>

        {/* Laptop — absolute, slides up from the bottom with 3D tilt */}
        <motion.div
          style={{
            y: laptopY,
            scale: laptopScale,
            rotateX: laptopRotateX,
            transformPerspective: 1400,
            transformOrigin: "50% 100%",
          }}
          className="absolute inset-x-0 top-[38vh] flex justify-center px-6"
        >
          <div className="w-full max-w-[920px]">
            {/* Screen bezel */}
            <div className="relative rounded-[22px] bg-navy-950 p-[10px] shadow-[0_40px_90px_-30px_rgba(10,26,64,0.55)]">
              <div className="rounded-[14px] bg-white overflow-hidden">
                <div className="px-8 pt-7 grid grid-cols-4 gap-8 text-left">
                  {[
                    { label: "Conversations handled", value: handled.toLocaleString() },
                    { label: "Resolved by AI", value: `${resolved}%` },
                    { label: "First response", value: `${first} sec` },
                    { label: "Customer satisfaction", value: `${(satRaw / 10).toFixed(1)}/5` },
                  ].map((k) => (
                    <div key={k.label}>
                      <div className="text-[9px] tracking-[0.2em] text-navy-950/50 uppercase">{k.label}</div>
                      <div className="mt-1 text-[32px] font-semibold tabular-nums text-navy-950">{k.value}</div>
                    </div>
                  ))}
                </div>

                <div className="px-8 py-7 grid grid-cols-5 gap-6">
                  <div className="col-span-3 rounded-xl border border-navy-950/5 p-5">
                    <div className="text-[9px] tracking-[0.2em] text-navy-950/45 uppercase mb-5">
                      Overnight volume by hour
                    </div>
                    <div className="flex items-end gap-1.5 h-[160px]">
                      {bars.map((h, i) => {
                        // Bars reveal one-by-one across the sim-time fill (6:15 → 8:20).
                        const thresh = (i / bars.length) * 0.95;
                        const scale = fill > thresh ? 1 : Math.max(0, (fill - thresh + 0.06) / 0.06);
                        return (
                          <div
                            key={i}
                            style={{
                              height: `${h * 100}%`,
                              transformOrigin: "bottom",
                              transform: `scaleY(${Math.max(0, Math.min(1, scale))})`,
                            }}
                            className={`flex-1 rounded-sm transition-transform ${
                              i % 3 === 0 ? "bg-brand-cyan/80" : "bg-brand-blue"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                  <div className="col-span-2 rounded-xl border border-navy-950/5 p-5">
                    <div className="text-[9px] tracking-[0.2em] text-navy-950/45 uppercase mb-5">
                      Who resolved it
                    </div>
                    <div className="flex items-center justify-center">
                      <svg viewBox="0 0 120 120" className="h-[140px] w-[140px] -rotate-90">
                        <circle cx="60" cy="60" r="48" fill="none" stroke="#dbe7fb" strokeWidth="18" />
                        <circle
                          cx="60"
                          cy="60"
                          r="48"
                          fill="none"
                          stroke="#1e77ff"
                          strokeWidth="18"
                          strokeDasharray="301.6"
                          strokeDashoffset={donutOffset}
                          style={{ transition: "stroke-dashoffset 0.3s ease" }}
                        />
                      </svg>
                    </div>
                    <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-navy-950/70">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-brand-blue" /> AI
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-brand-cyan" /> People
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Laptop base / chin hint */}
            <div className="relative mx-auto h-[8px] w-[96%] rounded-b-[6px] bg-gradient-to-b from-navy-900 to-navy-950/80" />
            <div className="relative mx-auto h-[3px] w-[18%] rounded-b-[4px] bg-navy-950/40" />

            <div className="mt-4 text-right text-[9px] tracking-[0.2em] text-navy-950/35 uppercase">
              Sample dashboard
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
