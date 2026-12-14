"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { useSharedLightDark } from "../SharedLightDarkProvider";

const faqs = [
  {
    q: "What SLAs do you commit to, and how are they reported?",
    a: "Service-level agreements are set per engagement — typical commitments cover first-response time, resolution time, quality score and compliance adherence. Reported every week to your named sponsor; a monthly outcome narrative rolls up the four-week pattern with variance commentary.",
  },
  {
    q: "What is your security and compliance posture?",
    a: "SOC 2 Type II controls, ISO 27001-aligned information security, PCI DSS for payment flows, and HIPAA-aligned handling for healthcare engagements. Access-restricted floors, role-based access control, no personal devices on the delivery floor, and region-locked data processing by default.",
  },
  {
    q: "How do you handle data residency across regions?",
    a: "Data is processed in the region of your choice — US, EU, UK, India, Philippines — with no cross-border transfer unless contractually authorised. Delivery centres in each region are staffed locally; follow-the-sun handovers pass workload metadata only, never raw customer data.",
  },
  {
    q: "What's the onboarding and transition timeline?",
    a: "Most engagements reach steady-state inside 90 days — pilot in 2–3 weeks, phased ramp over 6–10 weeks, full operational handover by day 90. Each milestone has a named deliverable and a documented sign-off; no big-bang cutovers.",
  },
  {
    q: "How does your commercial model work?",
    a: "Three options: per-seat (traditional FTE pricing), per-outcome (resolved conversation, qualified lead, processed record), or hybrid (seat-covered baseline + outcome-based upside). Delivery management is always a flat retainer so ownership isn't tied to volume.",
  },
  {
    q: "Do you offshore, nearshore or onshore?",
    a: "All three — you pick the mix. Onshore for regulated-sector escalations and premium brand voice; nearshore for timezone-aligned mid-market work; offshore for scale economics on back-office processing. Most clients run a blended delivery footprint by capability.",
  },
  {
    q: "How do you integrate with our existing tech stack?",
    a: "Standard connectors into every major CRM, telephony platform, ticketing system and data warehouse — plus API-first integration for in-house tooling. Our AI layer sits alongside your stack, not inside it; no forced platform migrations.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  // Intentionally bypass the shared light/dark provider — this section is
  // pinned to a white→pale-sapphire light theme regardless of global state.
  useSharedLightDark();

  // Light-theme palette — this section now sits on the shared
  // white→pale-sapphire gradient wrapper in app/page.tsx along with
  // Insights and LifeAtTelesix, so copy reads ink-on-light.
  const strong = "#0B1221";
  const muted = "rgba(11,18,33,0.6)";
  const faint = "rgba(11,18,33,0.45)";
  const divider = "rgba(11,18,33,0.12)";
  const accent = "#3D50D0";

  return (
    <section
      id="dark-again"
      data-nav-theme="light"
      className="relative py-28 overflow-hidden"
      style={{ background: "transparent" }}
    >

      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left column — F.A.Q lockup + one-line intro, sticky so it stays
            anchored while the long list scrolls. */}
        <div className="lg:col-span-3 lg:sticky lg:top-28">
          <motion.h2
            initial={{ opacity: 0, y: 60, scale: 0.94, filter: "blur(12px)" }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "var(--font-hero), system-ui, sans-serif" }}
            className="text-[72px] md:text-[96px] leading-[0.95] tracking-[-0.03em] font-bold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent"
          >
            F.A.Q
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ color: "#595959" }}
            className="mt-6 max-w-[220px] text-sm leading-relaxed font-medium"
          >
            Straightforward answers, so you can move forward with confidence.
          </motion.p>
        </div>

        {/* Middle column — the list itself. Number · question · dot. The
            dot is the open/closed affordance (solid when open, faint when
            closed) rather than the old ± glyph. */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.08,
                delayChildren: 0.1,
              },
            },
          }}
          style={{ borderColor: divider }}
          className="lg:col-span-6 divide-y border-y"
        >
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={i}
                variants={{
                  hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
                  visible: {
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                    transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] },
                  },
                }}
                style={{ borderColor: divider }}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="w-full flex items-center gap-6 py-5 text-left"
                >
                  <motion.span style={{ color: faint }} className="text-[11px] tracking-[0.2em] w-8">
                    {String(i + 1).padStart(2, "0")}
                  </motion.span>
                  <motion.span
                    style={{ color: strong }}
                    className="flex-1 text-[16px] font-bold"
                  >
                    {f.q}
                  </motion.span>
                  {/* Status dot — filled & slightly larger when open, hollow
                      hairline otherwise. Pure visual; keeps row height stable. */}
                  <motion.span
                    aria-hidden
                    style={{
                      backgroundColor: isOpen ? strong : "transparent",
                      borderColor: faint,
                    }}
                    className={`inline-block rounded-full border ${isOpen ? "w-2.5 h-2.5" : "w-1.5 h-1.5"}`}
                  />
                </button>
                {isOpen && (
                  <motion.div style={{ color: "#595959" }} className="pb-6 pl-14 pr-8 text-[13px] leading-relaxed font-medium">
                    {f.a}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Right column — contact fallback, lightly weighted so it reads as
            a caption, not a second CTA. */}
        <div className="lg:col-span-3 lg:sticky lg:top-28">
          <motion.p
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ color: strong }}
            className="text-[15px] leading-[1.45] max-w-[220px]"
          >
            Still have questions? Our team is here to help.
          </motion.p>
          <motion.a
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            href="mailto:hello@telesixglobal.com"
            style={{ color: accent }}
            className="mt-8 inline-flex items-center text-[11px] tracking-[0.3em] uppercase font-semibold"
          >
            Email us
          </motion.a>
        </div>
      </div>
    </section>
  );
}

