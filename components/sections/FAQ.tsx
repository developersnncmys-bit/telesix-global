"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import WorldMapBackground from "../WorldMapBackground";
import { useSharedLightDark } from "../SharedLightDarkProvider";

const faqs = [
  {
    q: "How does Telesix combine AI and people?",
    a: "The AI handles repetitive questions instantly, and writes a handover note for every complex case so your customer never repeats themselves.",
  },
  { q: "Can you work in our brand voice?", a: "Yes — we train the AI on your tone, policies and help center before go-live." },
  { q: "Which channels do you support?", a: "Voice, chat, email, and in-app messaging. We can add SMS and WhatsApp on request." },
  { q: "How fast can you start?", a: "Most pilots launch in 2–3 weeks. A full ramp takes 4–8 weeks depending on channel mix." },
  { q: "How is pricing calculated?", a: "Outcome based: you pay per resolved conversation or qualified lead. A flat retainer covers the delivery manager." },
  { q: "How do you keep our customer data secure?", a: "SOC 2-aligned controls, access-restricted floors, no personal phones on the floor, and region-locked data processing." },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const theme = useSharedLightDark();

  if (!theme) {
    return <StaticFAQ open={open} setOpen={setOpen} />;
  }

  const { textStrong, textAccent, textMuted, textFaint, divider, dotsLightOpacity, dotsDarkOpacity } = theme;

  return (
    <section id="dark-again" className="relative py-28 overflow-hidden">
      {/* Shared bg is behind. Dots crossfade with the theme. */}
      <motion.div style={{ opacity: dotsLightOpacity }} className="absolute inset-0">
        <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
      </motion.div>
      <motion.div style={{ opacity: dotsDarkOpacity }} className="absolute inset-0">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
      </motion.div>

      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <motion.h2 style={{ color: textStrong }} className="headline text-[40px] md:text-[56px] leading-[1.05]">
            Questions,
            <br />
            <motion.span style={{ color: textAccent }} className="font-light">
              answered.
            </motion.span>
          </motion.h2>
          <motion.p style={{ color: textMuted }} className="mt-6 max-w-sm text-sm leading-relaxed">
            Straightforward answers, so you can move forward with confidence.
          </motion.p>
        </div>

        <motion.div
          style={{ borderColor: divider }}
          className="lg:col-span-7 divide-y border-y"
        >
          {faqs.map((f, i) => (
            <motion.div key={i} style={{ borderColor: divider }}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center gap-6 py-5 text-left"
              >
                <motion.span style={{ color: textFaint }} className="text-[11px] tracking-[0.2em] w-6">
                  0{i + 1}
                </motion.span>
                <motion.span style={{ color: textStrong }} className="flex-1 text-[16px]">
                  {f.q}
                </motion.span>
                <motion.span style={{ color: textMuted }} className="text-xl">
                  {open === i ? "−" : "+"}
                </motion.span>
              </button>
              {open === i && (
                <motion.div style={{ color: textMuted }} className="pb-6 pl-12 pr-8 text-[13px] leading-relaxed">
                  {f.a}
                </motion.div>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* Dark-only fallback if rendered outside the shared provider. */
function StaticFAQ({ open, setOpen }: { open: number | null; setOpen: (n: number | null) => void }) {
  return (
    <section id="dark-again" className="relative bg-navy-950 py-28 overflow-hidden">
      <WorldMapBackground className="absolute inset-0 w-full h-full" />
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-28">
          <h2 className="headline text-[40px] md:text-[56px] text-white leading-[1.05]">
            Questions,
            <br />
            <span className="text-brand-sky/80 font-light">answered.</span>
          </h2>
          <p className="mt-6 max-w-sm text-white/55 text-sm leading-relaxed">
            Straightforward answers, so you can move forward with confidence.
          </p>
        </div>
        <div className="lg:col-span-7 divide-y divide-white/10 border-y border-white/10">
          {faqs.map((f, i) => (
            <div key={i}>
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center gap-6 py-5 text-left"
              >
                <span className="text-[11px] tracking-[0.2em] text-white/40 w-6">0{i + 1}</span>
                <span className="flex-1 text-white text-[16px]">{f.q}</span>
                <span className="text-white/60 text-xl">{open === i ? "−" : "+"}</span>
              </button>
              {open === i && (
                <div className="pb-6 pl-12 pr-8 text-white/60 text-[13px] leading-relaxed">{f.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
