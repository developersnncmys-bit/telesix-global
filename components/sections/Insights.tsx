"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import WorldMapBackground from "../WorldMapBackground";

const posts = [
  { date: "Nov 24, 2026", title: "AI agents or human agents? Why the answer is both", tag: "AI OPERATIONS" },
  { date: "Nov 18, 2026", title: "Outcome based pricing, explained for support leaders", tag: "PRICING" },
  { date: "Nov 12, 2026", title: "How to plan a 90-day support transition", tag: "OPERATIONS" },
];

export default function Insights() {
  const ref = useRef<HTMLDivElement>(null);
  // Progress 0: section top at viewport top. Progress 1: section bottom at viewport top.
  // Transition happens only AFTER the user has scrolled through most of the section,
  // so the text/bg stay in the LIGHT state while the content is being read.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const bgColor = useTransform(scrollYProgress, [0.9, 1], ["#e6edf8", "#040d26"]);
  const dotsLightOpacity = useTransform(scrollYProgress, [0.9, 1], [0.7, 0]);
  const dotsDarkOpacity = useTransform(scrollYProgress, [0.9, 1], [0, 0.7]);
  const textStrong = useTransform(scrollYProgress, [0.9, 1], ["#040d26", "#ffffff"]);
  const textMuted = useTransform(scrollYProgress, [0.9, 1], ["rgba(4,13,38,0.5)", "rgba(255,255,255,0.5)"]);
  const borderColor = useTransform(scrollYProgress, [0.9, 1], ["rgba(4,13,38,0.1)", "rgba(255,255,255,0.1)"]);

  return (
    <section ref={ref} className="relative py-24">
      <motion.div style={{ backgroundColor: bgColor }} className="absolute inset-0" />
      <motion.div style={{ opacity: dotsLightOpacity }} className="absolute inset-0">
        <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
      </motion.div>
      <motion.div style={{ opacity: dotsDarkOpacity }} className="absolute inset-0">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
      </motion.div>
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex items-end justify-between mb-8">
          <motion.h2 style={{ color: textStrong }} className="headline text-[40px] md:text-[56px]">
            What&apos;s changing in<br />
            <span className="text-brand-blue/80 font-light">customer experience.</span>
          </motion.h2>
          <motion.a
            style={{ color: textStrong, borderColor }}
            className="rounded-full border px-4 py-2 text-[12px] hover:bg-white/5"
          >
            View all insights
          </motion.a>
        </div>
        <motion.div
          style={{ borderColor }}
          className="divide-y border-t border-b"
        >
          {posts.map((p) => (
            <motion.a
              key={p.title}
              style={{ borderColor }}
              className="flex items-center justify-between py-5 transition cursor-pointer"
            >
              <motion.div style={{ color: textMuted }} className="text-[11px] tracking-[0.2em] uppercase w-28">
                {p.date}
              </motion.div>
              <motion.div style={{ color: textStrong }} className="flex-1 text-[15px] font-medium">
                {p.title}
              </motion.div>
              <motion.div style={{ color: textMuted }} className="text-[10px] tracking-[0.2em]">
                {p.tag}
              </motion.div>
            </motion.a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
