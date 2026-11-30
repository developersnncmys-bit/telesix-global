"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import WorldMapBackground from "../WorldMapBackground";

export default function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  // Offset chosen so progress maps cleanly across the full section:
  //   0.0 = pin just activated (section top at viewport top)
  //   0.5 = pin RELEASES (section bottom at viewport bottom)
  //   1.0 = section fully scrolled past (bottom at viewport top)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // Content visible and PARKED during pin (progress 0 → 0.5). Right after pin
  // releases, content slides UP and fades OUT quickly (0.5 → 0.6 = ~20vh of
  // scroll) so it's gone before the clock starts moving to the right. This
  // avoids any path crossing between clock and content.
  const contentOpacity = useTransform(scrollYProgress, [0, 0.05, 0.55, 0.6], [0, 1, 1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.05, 0.5, 0.6], [30, 0, 0, -600]);

  return (
    <section
      id="enquiry"
      ref={ref}
      className="relative bg-navy-950"
      style={{ height: "200vh" }}
    >
      {/* Time range markers (invisible). They split FinalCTA's 200vh into two
          time regions so the TimelineController ticks the clock:
            0  → 100vh: 7:00 PM → 8:11 PM (pin phase)
            100 → 200vh: 8:11 PM → 8:37 PM (post-pin, un-dock phase) */}
      <div
        data-tstart="43:00"
        data-tend="44:11"
        className="absolute top-0 left-0 w-full pointer-events-none"
        style={{ height: "100vh" }}
        aria-hidden
      />
      <div
        data-tstart="44:11"
        data-tend="44:37"
        className="absolute left-0 w-full pointer-events-none"
        style={{ top: "100vh", height: "100vh" }}
        aria-hidden
      />

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
        <div className="relative h-full flex flex-col items-center mx-auto max-w-[900px] px-6 text-center pt-[18vh]">
          {/* The ClockWidget flies in from the top-right and docks at this slot. */}
          <div id="enquiry-clock-slot" className="relative h-[260px] w-[220px] mb-10" />

          <motion.div
            style={{ opacity: contentOpacity, y: contentY }}
            className="relative"
          >
            <h2 className="headline text-[34px] md:text-[48px] text-white">
              Ready for support<br />
              <span className="text-brand-sky/80 font-light">that never sleeps?</span>
            </h2>
            <p className="mt-5 max-w-md mx-auto text-white/55 text-[13px] leading-relaxed">
              Tell us four things. We will come back with a clear plan and a transparent quote.
            </p>
            <div className="mt-6 flex items-center justify-center flex-wrap gap-2">
              {["Industry", "Team size", "Geography", "Timeline"].map((n) => (
                <span key={n} className="chip">
                  {n}
                </span>
              ))}
            </div>
            <div className="mt-8">
              <a className="btn-primary">Start your enquiry</a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
