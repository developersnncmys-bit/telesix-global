"use client";

import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { useRef, useState } from "react";
import { useSimTime } from "../SimTimeContext";
import WorldMapBackground from "../WorldMapBackground";

const messages = [
  { from: "user", text: "My payment went through twice. Can one of them be refunded?" },
  { from: "ai", text: "I can see both charges on your order. I've reversed the duplicate payment." },
  { from: "ai", text: "You'll see the refund in 3 to 5 working days. Anything else I can help with?" },
  { from: "user", text: "Wow, that was quick. Thank you!" },
];

const checklist = [
  "Intent: duplicate payment",
  "Order and both charges verified",
  "Refund policy: eligible",
  "Duplicate payment reversed",
  "Customer notified",
];

export default function CustomerNeedsHelp() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Discrete values derived from scroll progress
  // chatStep: 0 empty · 1 user msg + typing · 2 + AI msg 1 · 3 + AI msg 2 · 4 + user msg 2 · 5 + ✓ Resolved
  const [chatStep, setChatStep] = useState(0);
  const [checkStep, setCheckStep] = useState(0);   // number of checklist items ticked (0..5)
  const [sec, setSec] = useState(0);               // response-time counter 0..4
  const [phase, setPhase] = useState<"need" | "resolve">("need");

  // Reads shared NY time driven by scroll (see TimelineController)
  const now = useSimTime();
  const nyHour12 = ((now.getHours() + 11) % 12) + 1;
  const nyMm = now.getMinutes().toString().padStart(2, "0");
  const nyAmPm = now.getHours() >= 12 ? "PM" : "AM";

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    // Chat messages (independent of checklist)
    let cs = 0;
    if (p >= 0.82) cs = 5;       // + ✓ Resolved badge
    else if (p >= 0.72) cs = 4;  // + user msg 2
    else if (p >= 0.62) cs = 3;  // + AI msg 2
    else if (p >= 0.54) cs = 2;  // + AI msg 1 (typing disappears)
    else if (p >= 0.08) cs = 1;  // user msg + typing
    setChatStep(cs);

    // Checklist ticks off while AI is "thinking" — before AI responds
    let chk = 0;
    if (p >= 0.44) chk = 5;
    else if (p >= 0.36) chk = 3;
    else if (p >= 0.28) chk = 2;
    else if (p >= 0.18) chk = 1;
    setCheckStep(chk);

    // Response-time counter
    let s = 0;
    if (p >= 0.54) s = 4;
    else if (p >= 0.44) s = 3;
    else if (p >= 0.28) s = 2;
    else if (p >= 0.18) s = 1;
    setSec(s);

    // Headline morph roughly at the point the checklist completes
    setPhase(p > 0.46 ? "resolve" : "need");
  });

  // Phone subtle parallax
  const phoneY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const phoneRotate = useTransform(scrollYProgress, [0, 1], [8, 2]);

  return (
    <section id="day" ref={ref} className="relative bg-navy-950" style={{ height: "300vh" }}>
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden pt-24">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />

        <div className="relative mx-auto max-w-[1200px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center w-full">
          {/* Left */}
          <div className="lg:col-span-5 lg:-ml-[40px]">
            <div className="text-eyebrow mb-4">New York</div>
            <div className="text-[80px] md:text-[112px] font-light tabular-nums tracking-tight text-white leading-none whitespace-nowrap">
              {nyHour12}:{nyMm} {nyAmPm}
            </div>
            <div className="relative mt-8 h-[110px]">
              <motion.h2
                animate={{ opacity: phase === "need" ? 1 : 0, y: phase === "need" ? 0 : -24 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 headline text-[36px] md:text-[44px] text-white"
              >
                A customer<br />needs help.
              </motion.h2>
              <motion.h2
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: phase === "resolve" ? 1 : 0, y: phase === "resolve" ? 0 : 24 }}
                transition={{ duration: 0.7 }}
                className="absolute inset-0 headline text-[34px] md:text-[42px] text-white"
              >
                Telesix AI resolves it<br />
                <span className="text-brand-sky/80 font-light">in seconds.</span>
              </motion.h2>
            </div>
            <div className="relative mt-6 max-w-sm h-[70px]">
              <motion.p
                animate={{ opacity: phase === "need" ? 1 : 0 }}
                className="absolute inset-0 text-white/55 text-sm leading-relaxed"
              >
                It is late, the payment went through twice, and they want an answer now, not tomorrow morning.
              </motion.p>
              <motion.p
                animate={{ opacity: phase === "resolve" ? 1 : 0 }}
                className="absolute inset-0 text-white/55 text-sm leading-relaxed"
              >
                The simple questions are answered instantly, accurately and in your brand&apos;s voice. No queue, no waiting.
              </motion.p>
            </div>
          </div>

          {/* Phone */}
          <div className="lg:col-span-4 flex justify-center">
            <motion.div
              style={{ y: phoneY, rotate: phoneRotate }}
              className="relative h-[520px] w-[270px] rounded-[44px] bg-black border-[10px] border-neutral-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]"
            >
              <div className="absolute top-2 left-1/2 -translate-x-1/2 h-6 w-20 rounded-full bg-black z-10" />
              <div className="h-full w-full rounded-[32px] bg-white overflow-hidden flex flex-col">
                <div className="px-4 pt-10 pb-3 border-b border-neutral-100 flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-brand-blue" />
                  <div>
                    <div className="text-[13px] font-semibold text-neutral-900">Support</div>
                    <div className="text-[10px] text-emerald-600 flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online now
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-hidden px-3 py-3 space-y-2">
                  {messages.map((m, i) => {
                    if (i >= chatStep) return null;
                    const user = m.from === "user";
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`flex ${user ? "justify-end" : "justify-start"}`}
                      >
                        <div className="max-w-[85%]">
                          {!user && (
                            <div className="text-[9px] tracking-[0.18em] text-brand-blue font-semibold mb-1">
                              TELESIX AI
                            </div>
                          )}
                          <div
                            className={`rounded-2xl px-3 py-2 text-[11px] leading-snug ${
                              user ? "bg-brand-blue text-white rounded-br-sm" : "bg-neutral-100 text-neutral-900 rounded-bl-sm"
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                  {chatStep === 1 && (
                    <div className="flex justify-start">
                      <div className="bg-neutral-100 rounded-full px-3 py-1.5 text-neutral-500 text-xs">...</div>
                    </div>
                  )}
                  {chatStep >= 5 && (
                    <div className="flex items-center justify-center gap-1 text-[10px] text-emerald-600 pt-1">
                      <span>✓</span> Resolved by Telesix AI
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)]">
              <div className="text-eyebrow mb-4">Telesix AI at work</div>
              <ul className="space-y-3">
                {checklist.map((c, i) => (
                  <motion.li
                    key={c}
                    animate={{ opacity: checkStep > i ? 1 : 0.25, x: checkStep > i ? 0 : -4 }}
                    transition={{ duration: 0.3 }}
                    className="flex items-start gap-2.5 text-[13px] text-white/85"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                        checkStep > i ? "bg-emerald-500 text-white" : "bg-white/10 text-white/40"
                      }`}
                    >
                      ✓
                    </span>
                    {c}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 pt-4 border-t border-white/10 flex items-end justify-between">
                <div className="text-eyebrow">Response time</div>
                <div className="text-white text-[28px] font-light tabular-nums">
                  00:{sec.toString().padStart(2, "0")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
