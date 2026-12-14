"use client";

import { motion } from "framer-motion";
import { useState } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const CASES = [
  {
    metric: "46%",
    unit: "FCR uplift",
    headline:
      "Regional retail bank moved L1 digital support to AI-augmented operations in 90 days.",
    body:
      "Chat and voice unified under one AI-first routing layer with human-in-the-loop fallback. First-contact resolution lifted 46% within one quarter — zero security exceptions.",
    capability: "Contact Centre & CX",
    industry: "Banking",
    image: "/banking.webp",
  },
  {
    metric: "38%",
    unit: "conversion lift",
    headline:
      "Global SaaS vendor replaced the outbound SDR pool with an analytics-driven coaching loop.",
    body:
      "Every call scored for intent, objection pattern and close signal; coaching routed to the sellers moving the needle. Outbound conversion lifted 38% in six months.",
    capability: "Analytics & Intelligence",
    industry: "Technology",
    image: "/technology.webp",
  },
  {
    metric: "$1.8M",
    unit: "annual run-rate saving",
    headline:
      "Top-tier insurer automated 60% of first-notice-of-loss intake with audited workflow.",
    body:
      "FNOL triage, document verification and routing moved from manual to audited automation. 60% straight-through processing. $1.8M saved annually, with full regulator-ready audit trails.",
    capability: "Digital Transformation & Automation",
    industry: "Insurance",
    image: "/Insurance.webp",
  },
];

type CaseStudy = (typeof CASES)[number];

function OutcomeCard({
  item,
  index,
  onRead,
}: {
  item: CaseStudy;
  index: number;
  onRead: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTapped, setIsTapped] = useState(false);

  const isActive = isHovered || isFocused || isTapped;

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 70,
        scale: 0.93,
        filter: "blur(12px)",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
      }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 1.1,
        delay: index * 0.14,
        ease: [0.16, 1, 0.3, 1],
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setIsFocused(false);
        }
      }}
      className="relative isolate w-full h-[520px] lg:h-[560px] rounded-[28px] overflow-hidden bg-[#0B1221]"
    >
      {/* Full-cover background photograph */}

      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url("${item.image}")`,
        }}
        animate={{
          scale: isActive ? 1.04 : 1,
        }}
        transition={{
          duration: 0.7,
          ease: EASE,
        }}
      />

      {/* Default dark gradient behind bottom text */}

      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(5,12,24,0.04) 0%, rgba(5,12,24,0.10) 25%, rgba(5,12,24,0.38) 48%, rgba(5,12,24,0.78) 75%, rgba(5,12,24,0.95) 100%)",
        }}
        animate={{
          opacity: isActive ? 0 : 1,
        }}
        transition={{
          duration: 0.45,
          ease: EASE,
        }}
      />

      {/* Full sapphire-blue hover overlay */}

      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(145deg, rgba(44,72,190,0.94) 0%, rgba(31,55,151,0.96) 100%)",
        }}
        initial={{ opacity: 0 }}
        animate={{
          opacity: isActive ? 1 : 0,
        }}
        transition={{
          duration: 0.45,
          ease: EASE,
        }}
      />

      {/* Default state — text over bottom of image */}

      <motion.div
        className="absolute inset-x-0 bottom-0 z-10 p-7 lg:p-8"
        animate={{
          opacity: isActive ? 0 : 1,
          y: isActive ? 16 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: EASE,
        }}
        style={{
          pointerEvents: "none",
        }}
        aria-hidden={isActive}
      >
        {/* Industry */}

        <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6D6FF]">
          {item.industry}
        </div>

        {/* Outcome metric */}

        <div
          className="text-[56px] lg:text-[64px] leading-none font-extrabold tabular-nums text-white"
          style={{
            fontFamily:
              "var(--font-hero), system-ui, sans-serif",
          }}
        >
          {item.metric}
        </div>

        <div className="mt-2 mb-5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80">
          {item.unit}
        </div>

        {/* Headline */}

        <h3 className="text-[20px] lg:text-[22px] font-medium leading-[1.35] text-white">
          {item.headline}
        </h3>
      </motion.div>

      {/* Hover state — description and button */}

      <motion.div
        className="absolute inset-0 z-20 flex flex-col justify-center p-7 lg:p-8"
        initial={{ opacity: 0, y: 18 }}
        animate={{
          opacity: isActive ? 1 : 0,
          y: isActive ? 0 : 18,
        }}
        transition={{
          duration: 0.4,
          delay: isActive ? 0.08 : 0,
          ease: EASE,
        }}
        style={{
          pointerEvents: isActive ? "auto" : "none",
        }}
      >
        {/* Capability label */}

        <div className="mb-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6E0FF]">
          {item.capability}
        </div>

        {/* Case study description */}

        <p className="text-[17px] lg:text-[18px] font-normal leading-[1.65] text-white">
          {item.body}
        </p>

        {/* Read case study button */}

        <div className="mt-8">
          <button
            type="button"
            onClick={onRead}
            tabIndex={isActive ? 0 : -1}
            className="inline-flex items-center justify-center gap-4 rounded-full bg-[#F4ECDC] px-6 py-3.5 text-[14px] font-semibold text-[#0B1221] transition-colors duration-300 hover:bg-white"
          >
            Read Case Study

            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12h15" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </motion.div>

      {/* Keyboard and touchscreen interaction */}

      <button
        type="button"
        aria-label={`Explore ${item.industry} case study`}
        aria-expanded={isActive}
        onClick={() => setIsTapped((value) => !value)}
        className="absolute inset-0 z-10 rounded-[28px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white"
        style={{
          pointerEvents: isActive ? "none" : "auto",
        }}
      />

      {/* Close hover content on touchscreen */}

      {isTapped && (
        <button
          type="button"
          aria-label="Close case study preview"
          onClick={() => {
            setIsTapped(false);
            setIsFocused(false);
          }}
          className="absolute right-5 top-5 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-xl text-white"
        >
          ×
        </button>
      )}
    </motion.article>
  );
}

export default function Outcomes() {
  const [selectedCase, setSelectedCase] =
    useState<CaseStudy | null>(null);

  return (
    <section
      className="relative isolate overflow-hidden py-24 lg:py-28"
      style={{
        background: `
          radial-gradient(
            ellipse at 80% 20%,
            rgba(61, 80, 208, 0.08),
            transparent 55%
          ),
          linear-gradient(
            120deg,
            #0a023c 0%,
            #020b35 50%,
            #020c21 100%
          )
        `,
      }}
    >
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">

        {/* Section heading — updated white text */}

        <motion.div
          initial={{
            opacity: 0,
            y: 60,
            scale: 0.95,
            filter: "blur(10px)",
          }}
          whileInView={{
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
          }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{
            duration: 1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14"
        >
          <div className="lg:col-span-7">

            {/* Eyebrow — white */}

            <div
              className="text-eyebrow mb-5"
              style={{ color: "#FFFFFF" }}
            >
              Proof, not playbooks
            </div>

            {/* Heading — white with existing gradient */}

            <h2
              className="headline text-[40px] md:text-[52px] lg:text-[60px] leading-[1.03] tracking-[-0.02em] text-white"
              style={{ fontWeight: 800 }}
            >
              What that looks like{" "}
              <span className="font-extrabold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent">
                in practice.
              </span>
            </h2>
          </div>

          {/* Section description — white */}

          <div className="lg:col-span-5 lg:pl-8">
            <p className="text-white text-[15px] leading-[1.7] max-w-[460px] font-light">
              Three signed engagements from the last 24
              months — client names anonymised to
              archetypes, metrics as reported in their
              quarter-end outcome reviews.
            </p>
          </div>
        </motion.div>

        {/* Full-image case study cards */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CASES.map((item, index) => (
            <OutcomeCard
              key={item.industry}
              item={item}
              index={index}
              onRead={() => setSelectedCase(item)}
            />
          ))}
        </div>

        {/* Case study details */}

        {selectedCase && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative mt-8 rounded-[24px] bg-white/90 backdrop-blur-xl p-7 lg:p-10"
          >
            <button
              type="button"
              onClick={() => setSelectedCase(null)}
              aria-label="Close case study"
              className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1221]/5 text-xl text-[#0B1221]"
            >
              ×
            </button>

            <div className="mb-4 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#3D50D0]">
              {selectedCase.industry} ·{" "}
              {selectedCase.capability}
            </div>

            <div
              className="text-[56px] font-extrabold leading-none text-[#0B1221]"
              style={{
                fontFamily:
                  "var(--font-hero), system-ui, sans-serif",
              }}
            >
              {selectedCase.metric}
            </div>

            <div className="mt-2 text-[12px] uppercase tracking-[0.16em] text-[#0B1221]/60">
              {selectedCase.unit}
            </div>

            <h3 className="mt-6 max-w-[800px] text-[24px] font-semibold leading-snug text-[#0B1221]">
              {selectedCase.headline}
            </h3>

            <p className="mt-4 max-w-[800px] text-[16px] leading-[1.8] text-[#0B1221]/75">
              {selectedCase.body}
            </p>
          </motion.div>
        )}

        {/* Section footer — white */}

        <p className="mt-10 text-center text-[11px] tracking-[0.15em] uppercase text-white font-medium">
          Client names available under NDA · Full case
          packs on request
        </p>
      </div>
    </section>
  );
}