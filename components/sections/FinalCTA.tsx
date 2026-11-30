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

  // Content fades in at section entry and then stays visible. No forced
  // slide-up: the sticky release naturally carries the content up with the
  // section — so the text is "coming up" at the same time the clock slides
  // right. They end up X-separated (text centered, clock top-right), so no
  // visual overlap even while both are moving.
  const contentOpacity = useTransform(scrollYProgress, [0, 0.05], [0, 1]);
  const contentY = useTransform(scrollYProgress, [0, 0.05], [30, 0]);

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
      {/* Marker 2 height is 40vh (not 100vh) so the time range completes
          within the user's reachable scroll. Footer is shorter than a
          viewport, so the last ~vh of the section is unreachable. Keeping
          marker 2 compact lets 8:37 actually land, and clamps to 8:37 for
          the post-marker scroll until the footer appears. */}
      <div
        data-tstart="44:11"
        data-tend="44:37"
        className="absolute left-0 w-full pointer-events-none"
        style={{ top: "100vh", height: "40vh" }}
        aria-hidden
      />

      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
        <div
          className="pointer-events-none absolute left-1/2 w-[320px] h-[320px] -translate-x-1/2 -translate-y-1/2"
          style={{ top: "calc(18vh + 130px)" }}
          aria-hidden
        >
          {[0, 1, 2, 3].map((d) => (
            <span
              key={d}
              className="ring-emit absolute left-1/2 top-1/2 h-full w-full rounded-full border border-brand-cyan/40"
              style={{ animationDelay: `${d}s` }}
            />
          ))}
        </div>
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
