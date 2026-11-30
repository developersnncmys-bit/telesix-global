"use client";

import { motion } from "framer-motion";
import WorldMapBackground from "../WorldMapBackground";
import { useSharedLightDark } from "../SharedLightDarkProvider";

const posts = [
  { date: "Nov 24, 2026", title: "AI agents or human agents? Why the answer is both", tag: "AI OPERATIONS" },
  { date: "Nov 18, 2026", title: "Outcome based pricing, explained for support leaders", tag: "PRICING" },
  { date: "Nov 12, 2026", title: "How to plan a 90-day support transition", tag: "OPERATIONS" },
];

export default function Insights() {
  const theme = useSharedLightDark();

  // Fallback (when rendered outside the shared provider): plain light bg.
  if (!theme) {
    return <StaticInsights />;
  }

  const { textStrong, textMuted, textFaint, divider, dotsLightOpacity, dotsDarkOpacity } = theme;

  return (
    <section className="relative py-24">
      {/* Background color comes from the shared provider; sections themselves
          are transparent so the single bg layer is visible through them. */}
      <motion.div style={{ opacity: dotsLightOpacity }} className="absolute inset-0">
        <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
      </motion.div>
      <motion.div style={{ opacity: dotsDarkOpacity }} className="absolute inset-0">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
      </motion.div>
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="flex items-end justify-between mb-8">
          <motion.h2 style={{ color: textStrong }} className="headline text-[40px] md:text-[56px]">
            What&apos;s changing in<br />
            <span className="text-brand-blue/80 font-light">customer experience.</span>
          </motion.h2>
          <motion.a
            style={{ color: textStrong, borderColor: divider }}
            className="rounded-full border px-4 py-2 text-[12px] hover:bg-white/5"
          >
            View all insights
          </motion.a>
        </div>
        <motion.div style={{ borderColor: divider }} className="divide-y border-t border-b">
          {posts.map((p) => (
            <motion.a
              key={p.title}
              style={{ borderColor: divider }}
              className="flex items-center justify-between py-5 transition cursor-pointer"
            >
              <motion.div style={{ color: textFaint }} className="text-[11px] tracking-[0.2em] uppercase w-28">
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

/* Standalone light-only fallback used if the component is ever rendered
   outside SharedLightDarkProvider. */
function StaticInsights() {
  return (
    <section className="relative bg-light-bg py-24">
      <div className="absolute inset-0 dotted-bg-light opacity-70" />
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="flex items-end justify-between mb-8">
          <h2 className="headline text-[40px] md:text-[56px] text-navy-950">
            What&apos;s changing in<br />
            <span className="text-brand-blue/80 font-light">customer experience.</span>
          </h2>
          <a className="rounded-full border border-navy-950/15 px-4 py-2 text-[12px] text-navy-950/80 hover:bg-navy-950/5">
            View all insights
          </a>
        </div>
        <div className="divide-y divide-navy-950/10 border-t border-b border-navy-950/10">
          {posts.map((p) => (
            <a
              key={p.title}
              className="flex items-center justify-between py-5 hover:bg-navy-950/[0.03] transition cursor-pointer"
            >
              <div className="text-[11px] tracking-[0.2em] text-navy-950/45 uppercase w-28">{p.date}</div>
              <div className="flex-1 text-navy-950 text-[15px] font-medium">{p.title}</div>
              <div className="text-[10px] tracking-[0.2em] text-navy-950/45">{p.tag}</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
