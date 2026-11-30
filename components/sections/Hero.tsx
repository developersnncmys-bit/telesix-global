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
  const yText = useTransform(scrollYProgress, [0.43, 0.55], [0, -40]);
  // Hero text snaps out as soon as the expansion begins — a very short fade
  // so the user doesn't see it ghosted through the growing globe.
  const opacityText = useTransform(scrollYProgress, [0.42, 0.5], [1, 0]);
  const bgOpacity = useTransform(scrollYProgress, [0.43, 0.75, 1], [1, 0.6, 0]);

  // Section bg stays mostly dark navy with only a very faint blue shift.
  const bgColor = useTransform(
    scrollYProgress,
    [0.43, 0.65, 0.85],
    ["#040d26", "#051030", "#071536"],
  );

  // Flat equirectangular world-map dots fade IN as the globe dissolves.
  const flatMapOpacity = useTransform(scrollYProgress, [0.55, 0.78], [0, 1]);
  // Flat map keeps zooming IN as the user keeps scrolling past the dissolve
  // point — so the dots appear to magnify into the next scene.
  const flatMapScale = useTransform(scrollYProgress, [0.55, 0.78, 1], [1.2, 1.4, 2.4]);
  // Focal blue dot stays visible all the way through the end of the hero,
  // only fading at the very last moment so the next section can take over.
  const focalOpacity = useTransform(
    scrollYProgress,
    [0.72, 0.85, 0.99, 1],
    [0, 1, 1, 0.9],
  );


  return (
    <section
      ref={ref}
      id="top"
      className="relative w-full"
      style={{ height: "320vh" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <motion.div style={{ backgroundColor: bgColor }} className="absolute inset-0" />

        {/* Faint world map + dotted grid at rest — fade out as transition progresses */}
        <motion.div style={{ opacity: bgOpacity }} className="absolute inset-0">
          <WorldMapBackground className="absolute inset-0 w-full h-full" />
        </motion.div>

        {/* Flat equirectangular world-map dots — fade IN as the globe
            dissolves, keep zooming as scroll continues. */}
        <motion.div
          style={{ opacity: flatMapOpacity }}
          className="absolute inset-x-0 top-[96px] bottom-0 overflow-hidden"
        >
          <motion.div
            style={{ scale: flatMapScale }}
            className="absolute inset-0 origin-center"
          >
            <WorldMapBackground
              className="absolute inset-0 w-full h-full"
              dotOpacity={0.22}
              dotRadius={0.6}
              dotFill="#cde3ff"
            />
          </motion.div>
        </motion.div>

        {/* Focal cyan dot — one dot on the flat map lights up blue.
            `initial opacity: 0` ensures that on first hydration (before the
            scrollYProgress motion value has emitted its first frame) the dot
            is invisible — otherwise on Vercel/production it briefly flashes
            at viewport center while the globe is still at rest. */}
        <motion.div
          initial={{ opacity: 0 }}
          style={{ opacity: focalOpacity }}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          <div className="relative h-5 w-5 rounded-full bg-brand-cyan shadow-[0_0_40px_14px_rgba(110,211,255,0.55)]" />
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
            <DottedGlobe scrollRef={ref} scrollYProgress={scrollYProgress} />
          </div>
        </div>
      </div>
    </section>
  );
}
