"use client";

import { motion } from "framer-motion";
import { useSharedLightDark } from "../SharedLightDarkProvider";

const posts = [
  { date: "Dec 02, 2026", title: "AI agents in regulated industries: what the governance frameworks actually require", tag: "COMPLIANCE" },
  { date: "Nov 24, 2026", title: "The first-hour paradox: why real-time payment ops need hybrid resolution", tag: "BANKING" },
  { date: "Nov 18, 2026", title: "Outcome-based commercials — a procurement playbook for BPO contracts", tag: "PROCUREMENT" },
  { date: "Nov 12, 2026", title: "Planning a 90-day support transition without a cutover weekend", tag: "OPERATIONS" },
];

export default function Insights() {
  // Intentionally bypass the shared light/dark provider — this section is
  // pinned to a white→pale-sapphire light theme regardless of global state.
  useSharedLightDark();

  const strong = "#0B1221";
  const muted = "rgba(11,18,33,0.6)";
  const faint = "rgba(11,18,33,0.45)";
  const divider = "rgba(11,18,33,0.12)";
  const accent = "#3D50D0";

  return (
    <section className="relative py-24" style={{ background: "transparent" }}>
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left — "INSIGHTS" wordmark + subcopy, matching the FAQ lockup. */}
        <div className="lg:col-span-3 lg:sticky lg:top-28">
          <motion.h2
            initial={{ opacity: 0, y: 60, scale: 0.94, filter: "blur(12px)" }}
            whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "var(--font-hero), system-ui, sans-serif" }}
            className="text-[72px] md:text-[96px] leading-[0.95] tracking-[-0.03em] font-bold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent pb-[0.15em]"
          >
            Insights
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            style={{ color: "#595959" }}
            className="mt-6 max-w-[220px] text-sm leading-relaxed font-medium"
          >
            What&apos;s changing in customer experience, in short.
          </motion.p>
        </div>

        {/* Middle — post list. Date · Title · Tag, with a hairline dot that
            fills on hover (parent `group` controls it). */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.1,
                delayChildren: 0.1,
              },
            },
          }}
          style={{ borderColor: divider }}
          className="lg:col-span-6 divide-y border-y"
        >
          {posts.map((p) => (
            <motion.a
              key={p.title}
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
              className="group flex items-center gap-6 py-5 transition cursor-pointer"
            >
              <div style={{ color: faint }} className="text-[11px] tracking-[0.2em] uppercase w-24">
                {p.date}
              </div>
              <div style={{ color: strong }} className="flex-1 text-[15px] font-medium">
                {p.title}
              </div>
              <div style={{ color: faint }} className="text-[10px] tracking-[0.2em] hidden md:block">
                {p.tag}
              </div>
              <span
                aria-hidden
                style={{ backgroundColor: "transparent", borderColor: faint }}
                className="inline-block w-1.5 h-1.5 rounded-full border group-hover:w-2.5 group-hover:h-2.5 transition-all"
              />
            </motion.a>
          ))}
        </motion.div>

        {/* Right — single CTA, styled as a light caption + uppercase link so
            it mirrors the FAQ's contact column. */}
        <div className="lg:col-span-3 lg:sticky lg:top-28">
          <motion.p
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ color: strong }}
            className="text-[15px] leading-[1.45] max-w-[220px]"
          >
            A longer read on each topic, in the full archive.
          </motion.p>
          <motion.a
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            href="#"
            style={{ color: accent }}
            className="mt-8 inline-flex items-center text-[11px] tracking-[0.3em] uppercase font-semibold"
          >
            View all insights
          </motion.a>
        </div>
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
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-3 lg:sticky lg:top-28">
          <h2
            style={{ fontFamily: "var(--font-hero), system-ui, sans-serif" }}
            className="text-[72px] md:text-[96px] leading-[0.95] tracking-[-0.03em] font-bold text-navy-950"
          >
            Insights
          </h2>
          <p className="mt-6 max-w-[220px] text-sm text-navy-950/55 leading-relaxed">
            What&apos;s changing in customer experience, in short.
          </p>
        </div>
        <div className="lg:col-span-6 divide-y divide-navy-950/10 border-t border-b border-navy-950/10">
          {posts.map((p) => (
            <a
              key={p.title}
              className="group flex items-center gap-6 py-5 hover:bg-navy-950/[0.03] transition cursor-pointer"
            >
              <div className="text-[11px] tracking-[0.2em] text-navy-950/45 uppercase w-24">{p.date}</div>
              <div className="flex-1 text-navy-950 text-[15px] font-medium">{p.title}</div>
              <div className="text-[10px] tracking-[0.2em] text-navy-950/45 hidden md:block">{p.tag}</div>
              <span
                aria-hidden
                className="inline-block w-1.5 h-1.5 rounded-full border border-navy-950/40 group-hover:w-2.5 group-hover:h-2.5 transition-all"
              />
            </a>
          ))}
        </div>
        <div className="lg:col-span-3 lg:sticky lg:top-28">
          <p className="text-[15px] text-navy-950 leading-[1.45] max-w-[220px]">
            A longer read on each topic, in the full archive.
          </p>
          <a
            href="#"
            className="mt-8 inline-flex items-center text-[11px] tracking-[0.3em] uppercase font-semibold text-brand-gold"
          >
            View all insights
          </a>
        </div>
      </div>
    </section>
  );
}
