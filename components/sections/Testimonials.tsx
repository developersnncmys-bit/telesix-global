"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/* Testimonials — TP-style 3-up carousel (Dec 2026).
   Three scene images visible at once: one large in the centre, two
   smaller + dimmer peeking from either side. Prev/next arrows rotate
   the carousel so a side scene slides to centre. Text content below
   updates to match whichever scene is active. */

const EASE = [0.22, 1, 0.36, 1] as const;

type Quote = {
  quote: string;
  role: string;
  co: string;
  capability: string;
  capHex: string;
  industry: string;
  image?: string;
};

const quotes: Quote[] = [
  {
    quote:
      "Within weeks, Telesix was handling our chat and email queues end-to-end. Their AI clears the simple questions and the team takes the rest — resolution times keep falling.",
    role: "VP, Customer Experience",
    co: "D2C retail · United States",
    capability: "Contact Centre & CX",
    capHex: "#3D50D0",
    industry: "Retail",
    image:
      "https://images.unsplash.com/photo-1552664730-d307ca884978?w=1400&auto=format&fit=crop&q=80",
  },
  {
    quote:
      "They took over our L1 and L2 technical support on a transition plan we could actually follow. Three quarters in, we're seeing a 46% first-contact resolution uplift.",
    role: "Head of Support",
    co: "SaaS company · United States",
    capability: "Technical Support",
    capHex: "#6541BB",
    industry: "Technology",
    image:
      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=1400&auto=format&fit=crop&q=80",
  },
  {
    quote:
      "Pricing tied to outcomes, not seats, keeps everyone focused on what matters: resolved conversations and qualified leads. The weekly scorecard is the only ops metric my CFO now asks about.",
    role: "Chief Operating Officer",
    co: "Services company · United Kingdom",
    capability: "Analytics & Intelligence",
    capHex: "#437A8F",
    industry: "Services",
    image:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1400&auto=format&fit=crop&q=80",
  },
];

/* Compute signed position of card `i` relative to current `active` index.
   Returns -1 for the left preview, 0 for the centre, 1 for the right
   preview. Wraps around the list length so the carousel feels infinite. */
function relativePosition(i: number, active: number, total: number): number {
  const raw = ((i - active) % total + total) % total;
  return raw > total / 2 ? raw - total : raw;
}

export default function Testimonials() {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = () => setIdx((p) => (p + 1) % quotes.length);
  const prev = () => setIdx((p) => (p - 1 + quotes.length) % quotes.length);

  // Auto-advance — rotate to the next slide every 5s. Pauses while the
  // cursor is over the carousel so the user can read the active quote.
  // Resets whenever `idx` changes (manual click / arrow) so the user
  // gets a full 5s with their chosen slide before the next tick.
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setIdx((p) => (p + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(t);
  }, [paused, idx]);

  const active = quotes[idx];

  return (
    <section
      className="relative py-20 lg:py-24 overflow-hidden"
      style={{
        // Mostly black with a soft deep-ink blend at the floor — not
        // pitch-black at the bottom. Keeps the section quiet without
        // feeling like a dead black panel.
        background:
          "linear-gradient(180deg, #000000 0%, #000000 40%, #040a45 100%)",
      }}
    >
      {/* Very subtle teal/amethyst breath on the floor */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(65% 55% at 15% 100%, rgba(67, 122, 143, 0.22) 0%, rgba(67, 122, 143, 0) 70%), radial-gradient(60% 50% at 85% 100%, rgba(101, 65, 187, 0.18) 0%, rgba(101, 65, 187, 0) 70%)",
        }}
      />

      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10">
        {/* Section header — centered stack: eyebrow → headline → lead */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center mb-10"
        >
          <div className="text-eyebrow mb-5" style={{ color: "#FFFFFF" }}>
            Client voices
          </div>
          <h2
            className="headline text-[40px] md:text-[52px] lg:text-[60px] text-brand-ivory leading-[1.03] tracking-[-0.02em] max-w-[1000px]"
            style={{ fontWeight: 800 }}
          >
            What our clients{" "}
            <span
              className="font-extrabold bg-gradient-to-r from-[#3D50D0] via-[#437A8F] to-[#488865] bg-clip-text text-transparent"
            >
              tell their boards.
            </span>
          </h2>
          <p className="mt-6 text-brand-ivory/65 text-[15px] leading-[1.7] max-w-[620px] font-light">
            Senior operators across retail, SaaS and services — names
            withheld on request, outcomes reported from live deployments.
          </p>
        </motion.div>

        {/* 3-up carousel — auto-advances every 5s, pauses on hover so
            users can read the active quote. Side scenes scaled + dimmed,
            arrows rotate the whole arrangement. */}
        <div
          className="relative mx-auto"
          style={{ height: 280 }}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {quotes.map((q, i) => {
            const pos = relativePosition(i, idx, quotes.length);
            // Only render centre + immediate neighbours. The rest stay
            // off-stage (opacity 0 so framer can still animate them if
            // the user jumps multiple steps).
            const visible = Math.abs(pos) <= 1;
            const isMain = pos === 0;

            return (
              <motion.button
                key={i}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Show testimonial ${i + 1}`}
                animate={{
                  x: `calc(-50% + ${pos * 46}%)`,
                  scale: isMain ? 1 : 0.78,
                  opacity: visible ? (isMain ? 1 : 0.45) : 0,
                  filter: isMain ? "blur(0px)" : "blur(1px)",
                  zIndex: isMain ? 10 : 5,
                  pointerEvents: visible ? "auto" : "none",
                }}
                transition={{ duration: 0.65, ease: EASE }}
                className="absolute top-0 left-1/2 rounded-2xl overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                style={{
                  width: "min(640px, 55vw)",
                  height: "100%",
                  background: q.image
                    ? "#0a080e"
                    : `linear-gradient(135deg, ${q.capHex} 0%, ${q.capHex}AA 45%, #0a080e 100%)`,
                  border: `1px solid ${q.capHex}40`,
                  transformOrigin: "center center",
                }}
              >
                {q.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={q.image}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}

                {!q.image && (
                  <>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full opacity-45 blur-3xl"
                      style={{ background: q.capHex }}
                    />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full opacity-25 blur-3xl"
                      style={{ background: "#C8A855" }}
                    />
                  </>
                )}

                {/* Industry label top-right */}
                <div className="absolute top-5 right-5">
                  <span
                    className="text-[10px] tracking-[0.25em] uppercase font-semibold px-3 py-1.5 rounded-md backdrop-blur-sm"
                    style={{
                      color: "#FFFFFF",
                      background: "rgba(0,0,0,0.35)",
                      border: "1px solid rgba(255,255,255,0.2)",
                    }}
                  >
                    {q.industry}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Text content — shows the active quote. Centered column:
            tag chips, big quote, named attribution underneath. Keyed
            on idx so framer remounts the block with a soft fade on
            each rotation. */}
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="mt-10 flex flex-col items-center text-center max-w-[880px] mx-auto"
        >
          {/* Combined capability + industry pill — one wider rounded-full
              tag with the capability label, hairline divider, and the
              industry label. */}
          <div
            className="inline-flex items-center gap-3 rounded-full py-2 px-4 mb-7"
            style={{
              background: `linear-gradient(135deg, ${active.capHex}22 0%, rgba(255,255,255,0.03) 100%)`,
              border: `1px solid ${active.capHex}55`,
              boxShadow: `0 10px 30px -14px ${active.capHex}55`,
            }}
          >
            <span
              className="text-[11px] tracking-[0.22em] uppercase font-bold whitespace-nowrap"
              style={{ color: active.capHex }}
            >
              {active.capability}
            </span>
            <span className="h-3 w-px bg-white/20" aria-hidden />
            <span className="text-[11px] tracking-[0.22em] uppercase font-semibold text-white/75 whitespace-nowrap">
              {active.industry}
            </span>
          </div>

          <p className="text-white text-[18px] md:text-[21px] leading-[1.55] font-light">
            {active.quote}
          </p>

          <div className="mt-8 pt-6 border-t border-white/10 w-full max-w-[380px]">
            <div className="text-white font-semibold text-[15px]">
              {active.role}
            </div>
            <div className="text-white/55 text-[13px] mt-1">
              {active.co}
            </div>
          </div>
        </motion.div>

        {/* Controls — slide counter + prev/next arrows */}
        <div className="mt-10 flex items-center justify-between">
          <div className="text-brand-ivory/70 text-[13px] tracking-[0.2em] uppercase font-semibold tabular-nums">
            {String(idx + 1).padStart(2, "0")}
            <span className="text-brand-ivory/30">
              {" "}/ {String(quotes.length).padStart(2, "0")}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={prev}
              aria-label="Previous testimonial"
              className="h-12 w-12 rounded-full border border-white/20 text-brand-ivory/85 hover:text-white hover:border-white/60 hover:bg-white/5 transition-all duration-300 inline-flex items-center justify-center"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={next}
              aria-label="Next testimonial"
              className="h-12 w-12 rounded-full border border-white/20 text-brand-ivory/85 hover:text-white hover:border-white/60 hover:bg-white/5 transition-all duration-300 inline-flex items-center justify-center"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
