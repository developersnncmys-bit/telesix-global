"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

export default function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Section is 320vh with 100vh sticky inner → useScroll reaches 1 at scroll
  // fraction (320-100)/320 = 0.6875 of the section's physical height. The
  // TimelineController's data-thold=0.5 means the clock reaches 8:11 at
  // physical scroll = 50% of 320vh = 160vh. In useScroll terms that's
  // 160 / 220 ≈ 0.73. So content must only fade in after that point.
  const contentOpacity = useTransform(scrollYProgress, [0.75, 0.9], [0, 1]);
  const contentY = useTransform(scrollYProgress, [0.75, 0.9], [30, 0]);

  return (
    <section
      id="enquiry"
      ref={ref}
      className="relative bg-navy-950"
      style={{ height: "320vh" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 dotted-bg opacity-70" />
        <div className="relative h-full flex flex-col items-center mx-auto max-w-[900px] px-6 text-center pt-[18vh]">
          {/* The ClockWidget flies in from the top-right and docks at this slot. */}
          <div id="enquiry-clock-slot" className="relative h-[260px] w-[220px] mb-10" />

          <motion.div
            style={{ opacity: contentOpacity, y: contentY }}
            className="relative"
          >
            <h2 className="headline text-[44px] md:text-[64px] text-white">
              Ready for support<br />
              <span className="text-brand-sky/80 font-light">that never sleeps?</span>
            </h2>
            <p className="mt-6 max-w-md mx-auto text-white/55 text-sm leading-relaxed">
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
