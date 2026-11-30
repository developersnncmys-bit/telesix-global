"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useRef, useState } from "react";
import { useSimTime } from "../SimTimeContext";
import WorldMapBackground from "../WorldMapBackground";

const services = [
  { num: "01", title: "Customer experience", body: "Voice, chat and email support in your customers' time zone.", icon: Headset },
  { num: "02", title: "AI operations", body: "AI agents and agent assist, with people in the loop.", icon: Spark },
  { num: "03", title: "Technical support", body: "Tiered L1 to L3 support with a clear escalation model.", icon: Link },
  { num: "04", title: "Back office and data", body: "Data entry, annotation, verification and reporting.", icon: DB },
  { num: "05", title: "Quality and analytics", body: "Every interaction scored, every week reported.", icon: Bars },
  { num: "06", title: "Lead qualification", body: "Enquiries qualified, so sales calls the right leads first.", icon: Target },
];

export default function EverythingOneTeam() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [p, setP] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setP(v));

  // Shared scroll-driven clock (same source as the top-right ClockWidget)
  const now = useSimTime();
  const nyHour12 = ((now.getHours() + 11) % 12) + 1;
  const nyMm = now.getMinutes().toString().padStart(2, "0");
  const nyAmPm = now.getHours() >= 12 ? "PM" : "AM";

  return (
    <section
      ref={ref}
      className="relative bg-light-bg"
      style={{ height: "500vh" }}
    >
      <div
        className="w-full flex items-center overflow-hidden bg-light-bg"
        style={{ position: "sticky", top: 0, height: "100vh" }}
      >
        <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
        <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start w-full">
          <div className="lg:col-span-5 lg:pt-16">
            <div className="text-eyebrow-dark mb-3">New York · {nyHour12}:{nyMm} {nyAmPm}</div>
            <h2 className="headline text-[48px] md:text-[68px] text-navy-950">
              Everything your<br />customers<br />need.
              <br />
              <span className="text-brand-blue/80 font-light">One team.</span>
            </h2>
            <p className="mt-8 max-w-sm text-navy-950/60 text-sm leading-relaxed">
              From the first hello to the final fix, run as one connected service with one point of contact.
            </p>
          </div>

          <div
            className="lg:col-span-7 grid grid-cols-3 gap-5 lg:pt-28"
            style={{ perspective: "1200px" }}
          >
            {services.map((s, i) => {
              const Icon = s.icon;
              // Cards reveal staggered across the sticky-pinned scroll range.
              const start = 0.05 + i * 0.13;
              const t = Math.min(1, Math.max(0, (p - start) / 0.14));
              const rotY = (1 - t) * -95; // -95deg (edge-on from the right) → 0deg (flat)
              return (
                <motion.div
                  key={s.num}
                  style={{
                    opacity: t,
                    transform: `rotateY(${rotY}deg)`,
                    transformOrigin: "right center",
                    transformStyle: "preserve-3d",
                    backfaceVisibility: "hidden",
                  }}
                  className="relative rounded-2xl bg-white border border-navy-950/5 p-7 min-h-[230px] flex flex-col shadow-[0_10px_30px_-20px_rgba(10,26,64,0.3)]"
                >
                  <div className="flex items-start justify-between">
                    <div className="h-10 w-10 rounded-xl bg-brand-blue text-white flex items-center justify-center shadow-[0_6px_16px_-6px_rgba(30,119,255,0.6)]">
                      <Icon />
                    </div>
                    <div className="text-[10px] tracking-[0.18em] text-navy-950/40">{s.num}</div>
                  </div>
                  <div className="mt-auto pt-10">
                    <h3 className="text-navy-950 font-semibold text-[15px] leading-tight">{s.title}</h3>
                    <p className="mt-2 text-navy-950/55 text-[12px] leading-relaxed">{s.body}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function Headset() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="2" y="14" width="5" height="6" rx="1.5" /><rect x="17" y="14" width="5" height="6" rx="1.5" /></svg>); }
function Spark() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>); }
function Link() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></svg>); }
function DB() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" /><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" /></svg>); }
function Bars() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 20V10M10 20V4M16 20v-8M22 20h-20" /></svg>); }
function Target() { return (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>); }
