"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import DottedGlobe from "../DottedGlobe";
import WorldMapBackground from "../WorldMapBackground";

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Phase 1 (scroll 0 → 0.43 = 9:00 → 9:50 PM): everything stays put, globe only
  // rotates subtly. Phase 2 (0.43 → 1.0 = 9:50 → 10:55 PM): text drifts up/fades,
  // background fades, globe-expand kicks in.
  const yText = useTransform(scrollYProgress, [0.43, 0.9], [0, -60]);
  const opacityText = useTransform(scrollYProgress, [0.43, 0.75], [1, 0]);
  const bgOpacity = useTransform(scrollYProgress, [0.43, 0.75, 1], [1, 0.6, 0]);

  return (
    <section
      ref={ref}
      id="top"
      className="relative w-full bg-navy-950"
      style={{ height: "320vh" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 bg-navy-950" />

        {/* Faint world map + dotted grid — fade out as transition progresses */}
        <motion.div style={{ opacity: bgOpacity }} className="absolute inset-0">
          <WorldMapBackground className="absolute inset-0 w-full h-full" />
          <div className="absolute inset-0 dotted-bg opacity-30" />
        </motion.div>

        {/* Hero content — pinned, drifts up and fades as transition begins */}
        <div className="relative h-full mx-auto max-w-[1200px] px-6 lg:px-10 pt-24 lg:pt-32 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            style={{ y: yText, opacity: opacityText }}
            className="lg:col-span-6 lg:-ml-[40px]"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
              className="text-eyebrow mb-6"
            >
              AI-first customer support · Gurugram, India
            </motion.div>

            <h1 className="headline text-[40px] md:text-[52px] lg:text-[64px] text-white">
              {[
                { text: "Your customers", delay: 0.25, className: "" },
                { text: "never stop.", delay: 0.4, className: "" },
                { text: "Neither do we.", delay: 0.55, className: "text-brand-sky/80 font-light" },
              ].map((line, i) => (
                <span
                  key={i}
                  className="block overflow-hidden pb-[0.08em]"
                >
                  <motion.span
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 0.85, delay: line.delay, ease: [0.2, 0.8, 0.2, 1] }}
                    className={`block ${line.className}`}
                  >
                    {line.text}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.95, ease: [0.2, 0.8, 0.2, 1] }}
              className="mt-8 max-w-md text-white/60 leading-relaxed"
            >
              Telesix Global runs customer support for brands worldwide, around the clock, with AI
              and trained people working as one team.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
              className="mt-8 flex items-center gap-3"
            >
              <a href="#enquiry" className="btn-primary">Talk with us</a>
              <a href="#day" className="btn-ghost">See a day with Telesix ↓</a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 1.3 }}
              className="mt-16 flex items-center gap-2 text-eyebrow"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-pulse-dot" />
              Customers worldwide · One team in Gurugram
            </motion.div>
          </motion.div>

          <div className="relative lg:col-span-6 flex justify-center">
            <DottedGlobe scrollRef={ref} />
          </div>
        </div>
      </div>
    </section>
  );
}
