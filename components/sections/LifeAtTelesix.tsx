"use client";

import { motion } from "framer-motion";
import { useState } from "react";

/* LifeAtTelesix — culture gallery, dark theme.
   Large display headline left, "Explore more" pill right, then a
   clean row of uniform-height vertical photo panels (no staggered
   offsets — all aligned flat at the top). Dark background matches
   the rest of the post-hero chapter. */

const EASE = [0.22, 1, 0.36, 1] as const;

type Panel = { src: string; alt: string };

const PANELS: Panel[] = [
  {
    src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=700&auto=format&fit=crop&q=80",
    alt: "Team collaboration around a table",
  },
  {
    src: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=700&auto=format&fit=crop&q=80",
    alt: "Diverse team in modern office",
  },
  {
    src: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=700&auto=format&fit=crop&q=80",
    alt: "Business strategy meeting",
  },
  {
    src: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=700&auto=format&fit=crop&q=80",
    alt: "Team workshop session",
  },
  {
    src: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=700&auto=format&fit=crop&q=80",
    alt: "Team celebration moment",
  },
  {
    src: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=700&auto=format&fit=crop&q=80",
    alt: "Colleagues working together",
  },
  {
    src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=700&auto=format&fit=crop&q=80",
    alt: "Focused work at the desk",
  },
  {
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=700&auto=format&fit=crop&q=80",
    alt: "Candid team meeting",
  },
  {
    src: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=700&auto=format&fit=crop&q=80",
    alt: "Stand-up discussion in the office",
  },
];

export default function LifeAtTelesix() {
  // Which card is currently hovered. null = flat resting row; number =
  // the row bulges into an arc centred on that index (that card pops
  // forward, its neighbours tilt in toward it and recede on the z-axis).
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section
      data-nav-theme="light"
      className="relative py-12 lg:py-14 overflow-hidden"
      style={{
        background: "transparent",
        color: "#0B1221",
      }}
    >
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        {/* Header row — big headline left, "Explore more" button right */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-8 lg:mb-10"
        >
          <h2
            className="text-[48px] md:text-[64px] lg:text-[80px] leading-[0.95] tracking-[-0.02em] font-bold"
            style={{
              fontFamily: "var(--font-hero), system-ui, sans-serif",
              color: "#0B1221",
            }}
          >
            Life at{" "}
            <span className="font-bold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent">
              Telesix.
            </span>
          </h2>

          <a
            href="#"
            className="inline-flex items-center gap-2 rounded-[10px] px-6 py-3 text-[14px] font-semibold border transition-colors text-[#0B1221] hover:bg-[#0B1221] hover:text-white shrink-0"
            style={{
              borderColor: "rgba(11, 18, 33, 0.3)",
            }}
          >
            Explore more
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17L17 7M9 7h8v8" />
            </svg>
          </a>
        </motion.div>

        {/* Gallery — DEFAULT is a flat, normal row of uniform cards.
            On hover of ANY card, the whole row bulges into a concave
            arc centred on the hovered index: that card pops forward
            with the CTA, its neighbours tilt toward it and recede on
            the z-axis — the further from the hovered card, the more
            tilt and more depth. (Vertex "Life at" reference.) */}
        <div className="relative overflow-x-auto lg:overflow-visible overflow-y-visible scrollbar-hide">
          <div
            className="flex items-stretch gap-3 lg:gap-4 min-w-max lg:min-w-0 py-6"
            style={{ perspective: "1800px" }}
            onMouseLeave={() => setHovered(null)}
          >
            {PANELS.map((panel, i) => {
              // When nothing is hovered, every card sits flat at rest.
              // When a card IS hovered, `signedDist` is this card's
              // position relative to the hovered one — left side gets
              // negative distance, right side positive. The arc is
              // computed off that signed distance so the fan centres
              // on whichever card the user is actually pointing at.
              const isActive = hovered === i;
              const anyHovered = hovered !== null;
              const signedDist = anyHovered ? i - (hovered as number) : 0;
              const absDist = Math.abs(signedDist);

              // Rest = (0,0,0,1). On hover, outer cards rotate toward
              // the active card, recede in z, drop slightly, and shrink.
              // The active card itself pops forward and scales up.
              // Neighbours also translate OUTWARD along x so they don't
              // overlap the enlarged active card — the further from the
              // hovered index, the more they shift sideways.
              const rotateY = anyHovered ? -signedDist * 14 : 0;
              const translateX = anyHovered
                ? signedDist * 22 + Math.sign(signedDist) * 10
                : 0;
              const translateZ = isActive
                ? 120
                : anyHovered
                ? -absDist * 40
                : 0;
              const translateY = isActive
                ? -24
                : anyHovered
                ? absDist * 4
                : 0;
              const scale = isActive
                ? 1.08
                : anyHovered
                ? Math.max(0.82, 1 - absDist * 0.04)
                : 1;

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  animate={{
                    rotateY,
                    x: translateX,
                    z: translateZ,
                    y: translateY,
                    scale,
                  }}
                  transition={{ duration: 0.5, ease: EASE }}
                  onMouseEnter={() => setHovered(i)}
                  className="relative flex-none lg:flex-1 w-[130px] sm:w-[160px] lg:w-auto h-[220px] lg:h-[260px] rounded-2xl overflow-hidden cursor-pointer"
                  style={{
                    transformStyle: "preserve-3d",
                    transformOrigin: "center bottom",
                    willChange: "transform",
                    zIndex: isActive ? 10 : 1,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={panel.src}
                    alt={panel.alt}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {/* Subtle dark gradient at the bottom — always visible */}
                  <div
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-16 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 0%, rgba(0, 0, 0, 0.5) 100%)",
                    }}
                  />
                  {/* Active-only overlay — deeper gradient + "Explore
                      now" pill. Shown only on the card the user is
                      actually pointing at. */}
                  <motion.div
                    aria-hidden
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="absolute inset-0 pointer-events-none flex items-end justify-center pb-5"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)",
                    }}
                  >
                    <motion.span
                      initial={false}
                      animate={{ y: isActive ? 0 : 12, opacity: isActive ? 1 : 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                      className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-semibold tracking-wide"
                      style={{ background: "#FFFFFF", color: "#181B3C" }}
                    >
                      Explore now
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 5l7 7-7 7" />
                      </svg>
                    </motion.span>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Closing CTA — "Take your next step" headline on the left,
            two pill buttons on the right. Sits directly below the
            culture gallery as the page's final call-to-action. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="mt-14 lg:mt-20 flex flex-col md:flex-row md:items-center md:justify-between gap-8"
        >
          <h3
            className="text-[32px] md:text-[42px] lg:text-[52px] leading-[1.03] tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-hero), system-ui, sans-serif", fontWeight: 700, color: "#0B1221" }}
          >
            Take your{" "}
            <span className="bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent pb-[0.1em]">
              next step
            </span>
          </h3>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Primary — filled navy, 10px corners. */}
            <a
              href="#capabilities"
              className="inline-flex items-center justify-center rounded-[10px] px-8 py-3.5 text-[15px] font-semibold text-white bg-[#0B1221] hover:bg-[#1A2340] transition-colors"
            >
              Explore our services
            </a>

            {/* Secondary — outlined navy, 10px corners. Inverts to a
                solid navy fill with white label on hover for parity with
                the "Explore more" button in the header row. */}
            <a
              href="#enquiry"
              className="inline-flex items-center justify-center rounded-[10px] px-8 py-3.5 text-[15px] font-semibold border transition-colors text-[#0B1221] hover:bg-[#0B1221] hover:text-white"
              style={{ borderColor: "rgba(11, 18, 33, 0.3)" }}
            >
              Start your enquiry
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
