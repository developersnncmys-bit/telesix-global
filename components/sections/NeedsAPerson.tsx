"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef, useState } from "react";
import { useSimTime } from "../SimTimeContext";
import WorldMapBackground from "../WorldMapBackground";

const notes = [
  "Customer: repeat buyer, 6 orders",
  "Issue: item arrived damaged",
  "Needs it before: Friday, a gift",
  "Already tried: photo shared, refund declined",
  "Mood: worried, polite",
];

export default function NeedsAPerson() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const [step, setStep] = useState(0);         // 0..7
  const [phase, setPhase] = useState<"needs" | "handover">("needs");

  // Reads shared NY time driven by scroll (see TimelineController)
  const now = useSimTime();
  const nyHour12 = ((now.getHours() + 11) % 12) + 1;
  const nyMm = now.getMinutes().toString().padStart(2, "0");
  const nyAmPm = now.getHours() >= 12 ? "PM" : "AM";
  const guru = new Date(now.getTime() + 10.5 * 3600_000);
  const guruHour12 = ((guru.getHours() + 11) % 12) + 1;
  const guruMm = guru.getMinutes().toString().padStart(2, "0");
  const guruAmPm = guru.getHours() >= 12 ? "PM" : "AM";

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    // 0 → 0.35 : handover note bullets appear one by one
    // 0.35 → 0.45 : Arjun card slides in
    // 0.45 → 0.55 : full context tick, headline morphs
    // 0.55 → 0.8 : Arjun message appears
    // 0.8 → 1 : resolved + stars
    setStep(Math.min(7, Math.floor(p * 9)));
    setPhase(p > 0.5 ? "handover" : "needs");
  });

  return (
    <section ref={ref} className="relative bg-navy-950 border-t border-white/5" style={{ height: "280vh" }}>
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
        <div className="relative mx-auto max-w-[1200px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start w-full">
          <div className="lg:col-span-5 lg:-ml-[40px]">
            <div className="text-eyebrow mb-4">New York</div>
            <div className="text-[80px] md:text-[112px] font-light tabular-nums tracking-tight text-white leading-none whitespace-nowrap">
              {nyHour12}:{nyMm} {nyAmPm}
            </div>
            <div className="relative mt-8 h-[110px]">
              <motion.h2
                animate={{ opacity: phase === "needs" ? 1 : 0, y: phase === "needs" ? 0 : -24 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 headline text-[34px] md:text-[42px] text-white"
              >
                Some questions<br />need a person.
              </motion.h2>
              <motion.h2
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: phase === "handover" ? 1 : 0, y: phase === "handover" ? 0 : 24 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 headline text-[34px] md:text-[42px] text-white"
              >
                In Gurugram<br />
                <span>it&apos;s </span>
                <span className="text-brand-sky/80 font-light">
                  {guruHour12}:{guruMm} {guruAmPm}.
                </span>
              </motion.h2>
            </div>
            <div className="relative mt-6 max-w-sm h-[70px]">
              <motion.p animate={{ opacity: phase === "needs" ? 1 : 0 }} className="absolute inset-0 text-white/55 text-sm leading-relaxed">
                A damaged gift, a delivery deadline, a worried customer. This one needs judgement and empathy.
              </motion.p>
              <motion.p animate={{ opacity: phase === "handover" ? 1 : 0 }} className="absolute inset-0 text-white/55 text-sm leading-relaxed">
                Our floor is fully staffed. The AI hands over with full context, so your customer never has to repeat themselves.
              </motion.p>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[520px]">
            {/* handover card */}
            <div className="absolute left-0 top-0 w-[340px] rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <div className="text-eyebrow mb-4">Telesix AI · handover note</div>
              <ul className="space-y-3">
                {notes.map((n, i) => (
                  <motion.li
                    key={n}
                    animate={{ opacity: step > i ? 1 : 0.2 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-start gap-2.5 text-[13px] text-white/85"
                  >
                    <span className={`mt-1.5 inline-block h-1.5 w-1.5 rounded-full ${step > i ? "bg-brand-cyan" : "bg-white/20"}`} />
                    {n}
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* dotted link */}
            <motion.svg
              animate={{ opacity: step >= 5 ? 1 : 0 }}
              className="absolute left-[340px] top-[130px] w-[30px] h-6"
            >
              <line x1="0" y1="12" x2="30" y2="12" stroke="#6ed3ff" strokeWidth="1.2" strokeDasharray="2 6">
                <animate attributeName="stroke-dashoffset" values="0;-16" dur="1.5s" repeatCount="indefinite" />
              </line>
            </motion.svg>

            {/* Arjun card */}
            <motion.div
              animate={{ opacity: step >= 6 ? 1 : 0, x: step >= 6 ? 0 : 20 }}
              transition={{ duration: 0.5 }}
              className="absolute left-[370px] top-[80px] w-[260px] rounded-2xl border border-white/10 bg-white/[0.04] p-5"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-blue flex items-center justify-center text-white text-sm font-semibold">
                  AK
                </div>
                <div>
                  <div className="text-white text-sm font-semibold">Arjun</div>
                  <div className="text-white/50 text-[11px]">Senior specialist · Gurugram</div>
                </div>
              </div>
              <motion.div
                animate={{ opacity: step >= 7 ? 1 : 0 }}
                className="mt-4 flex items-center gap-2 text-[12px] text-emerald-400"
              >
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  ✓
                </span>
                Full context received
              </motion.div>
            </motion.div>

            {/* Arjun message */}
            <motion.div
              animate={{ opacity: phase === "handover" ? 1 : 0, y: phase === "handover" ? 0 : 10 }}
              transition={{ duration: 0.6 }}
              className="absolute left-[0px] top-[300px] w-full max-w-[630px] rounded-2xl border border-white/10 bg-white/[0.04] p-5"
            >
              <div className="text-eyebrow mb-3">Arjun · to the customer</div>
              <p className="text-white/85 text-[13px] leading-relaxed">
                I&apos;ve arranged a replacement for delivery tomorrow, before your gift date, and the damaged
                one is collected at no cost. Tracking is on its way to your email.
              </p>
            </motion.div>

            {/* Resolved + stars */}
            <motion.div
              animate={{ opacity: scrollYProgress.get() > 0.8 ? 1 : 0, y: scrollYProgress.get() > 0.8 ? 0 : 6 }}
              transition={{ duration: 0.4 }}
              style={{ opacity: phase === "handover" && step >= 7 ? 1 : 0 }}
              className="absolute left-[180px] top-[440px] flex items-center gap-4"
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/90 text-white px-4 py-1.5 text-[12px] font-medium">
                ✓ Resolved by a person
              </span>
              <div className="flex items-center gap-1 text-brand-cyan text-lg">★★★★★</div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
