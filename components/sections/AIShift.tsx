"use client";

import { motion, useAnimation } from "framer-motion";
import { useEffect, useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const INK = "#181B3C";
const TEAL = "#437A8F";

export default function AIShift() {
  const h2Ref = useRef<HTMLHeadingElement>(null);
  const controls = useAnimation();

  useEffect(() => {
    let active = true;

    const run = async () => {
      try {
        while (active) {
          await controls.start("visible");
          if (!active) return;

          await new Promise((r) => setTimeout(r, 1200));
          if (!active) return;

          await controls.start("hidden");
          if (!active) return;

          await new Promise((r) => setTimeout(r, 300));
        }
      } catch {
        /* Animation cancelled */
      }
    };

    run();

    return () => {
      active = false;
      controls.stop();
    };
  }, [controls]);

  return (
    <section
      className="relative isolate overflow-hidden rounded-[28px]"
      style={{
        background: `
          radial-gradient(
            ellipse at 85% 25%,
            rgba(80, 100, 220, 0.16),
            transparent 55%
          ),
          linear-gradient(
            115deg,
            #FFFFFF 0%,
            #fafbff 45%,
            #eff9fc 65%,
            #9bbeff 100%
          )
        `,
      }}
    >
      <div className="relative mx-auto max-w-[1280px] px-6 lg:px-10 pt-12 lg:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left column */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="lg:col-span-5 lg:pb-12"
        >
          <div
            className="mb-6 text-[11px] font-semibold uppercase"
            style={{
              color: TEAL,
              letterSpacing: "0.3em",
            }}
          >
            The AI shift
          </div>

          <motion.h2
            ref={h2Ref}
            initial="hidden"
            animate={controls}
            variants={{
              hidden: {
                transition: {
                  staggerChildren: 0.015,
                  staggerDirection: -1,
                },
              },
              visible: {
                transition: {
                  staggerChildren: 0.025,
                  delayChildren: 0.05,
                },
              },
            }}
            className="text-[34px] md:text-[44px] lg:text-[50px] leading-[1.05] tracking-[-0.02em] font-semibold"
            style={{
              fontFamily:
                "var(--font-headline), var(--font-hero), system-ui",
            }}
          >
            <span style={{ color: "#0a0a0a" }}>
              {Array.from(
                "Most AI pilots never reach production. "
              ).map((char, i) => (
                <motion.span
                  key={`l1-${i}`}
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        duration: 0.15,
                        ease: EASE,
                      },
                    },
                  }}
                >
                  {char}
                </motion.span>
              ))}
            </span>

            <span
              className="font-light"
              style={{ color: TEAL }}
            >
              {Array.from("Yours shouldn’t be one of them.").map(
                (char, i) => (
                  <motion.span
                    key={`l2-${i}`}
                    variants={{
                      hidden: { opacity: 0 },
                      visible: {
                        opacity: 1,
                        transition: {
                          duration: 0.15,
                          ease: EASE,
                        },
                      },
                    }}
                  >
                    {char}
                  </motion.span>
                )
              )}
            </span>
          </motion.h2>

          {/* Description — black colour and medium weight */}
          <p
            className="mt-5 text-[15px] md:text-[16px] leading-[1.7] max-w-[480px] font-medium"
            style={{ color: "#000000" }}
          >
            Eighty percent of enterprise AI stalls before it ships. Telesix is
            built for the twenty that doesn’t — real deployments, governance
            baked in, and outcomes measured every week, not every quarter.
          </p>

          <a
            href="#insights"
            className="group relative mt-6 inline-flex items-center rounded-full py-3 pl-14 pr-7 font-semibold text-[14px] overflow-hidden"
            style={{
              background: "#0c0c0c",
              color: "#FFFFFF",
              boxShadow:
                "0 10px 24px -10px rgba(255, 247, 247, 0.35)",
            }}
          >
            <span
              className="absolute top-1/2 -translate-y-1/2 h-9 w-9 rounded-full inline-flex items-center justify-center transition-[left] duration-500 ease-out left-[6px] group-hover:left-[calc(100%-42px)]"
              style={{
                background: "#FFFFFF",
                color: INK,
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </span>

            <span className="transition-transform duration-500 ease-out group-hover:-translate-x-6">
              Beat the odds
            </span>
          </a>
        </motion.div>

        {/* Right column — iPad mockup */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{
            duration: 0.9,
            delay: 0.1,
            ease: EASE,
          }}
          className="lg:col-span-7 flex items-end justify-center lg:justify-end lg:-mr-10 xl:-mr-20"
        >
          <TabletMockup />
        </motion.div>
      </div>
    </section>
  );
}

/* Tablet mockup */

function TabletMockup() {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;

    if (!el) return;

    let frame: number;
    let pos = 0;

    const SPEED = 0.8;
    const PAUSE_MS = 900;

    let paused = false;
    let pauseTimer: ReturnType<typeof setTimeout>;
    let resetTimer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (paused) {
        frame = requestAnimationFrame(tick);
        return;
      }

      const maxScroll =
        el.scrollHeight - el.clientHeight;

      if (maxScroll <= 0) {
        frame = requestAnimationFrame(tick);
        return;
      }

      pos += SPEED;

      if (pos >= maxScroll) {
        pos = maxScroll;
        el.scrollTop = pos;
        paused = true;

        pauseTimer = setTimeout(() => {
          pos = 0;
          el.scrollTop = 0;

          resetTimer = setTimeout(() => {
            paused = false;
          }, PAUSE_MS);
        }, PAUSE_MS);
      } else {
        el.scrollTop = pos;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(pauseTimer);
      clearTimeout(resetTimer);
    };
  }, []);

  return (
    <div
      className="relative w-full max-w-[950px] mx-auto -mb-10 lg:-mb-14"
      style={{ aspectRatio: "3 / 2" }}
    >
      {/* iPad frame and hands */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/Ipad1.png"
        alt=""
        className="absolute inset-0 w-full h-full object-contain z-10 pointer-events-none select-none"
      />

      {/* iPad screen content */}
      <div
        className="absolute overflow-hidden bg-white"
        style={{
          left: "25.4%",
          top: "18.8%",
          width: "49.5%",
          height: "51%",
        }}
      >
        <div
          ref={scrollRef}
          className="h-full overflow-y-auto scrollbar-hide"
          style={{ scrollbarWidth: "none" }}
        >
          <TabletScreenContent />
        </div>
      </div>
    </div>
  );
}

/* Telesix Insights screen */

function TabletScreenContent() {
  return (
    <>
      {/* Top app bar */}
      <div
        className="shrink-0 flex items-center justify-between px-5 py-3 border-b bg-white"
        style={{
          borderColor: "rgba(24, 27, 60, 0.08)",
        }}
      >
        <div
          className="text-[10px] font-bold uppercase tracking-[0.22em]"
          style={{ color: TEAL }}
        >
          Telesix Insights
        </div>

        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-[5px] w-[5px] rounded-full"
              style={{
                background: "rgba(24, 27, 60, 0.3)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Featured video */}
      <div className="px-5 pt-4">
        <div
          className="relative rounded-xl overflow-hidden"
          style={{ aspectRatio: "16 / 8" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=640&q=80"
            alt="Executive interview"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/40 to-black/10" />

          <div className="absolute top-3 left-3 right-14">
            <div className="text-white text-[11px] font-semibold leading-[1.2]">
              Reinvent or Evolve: Intelligent Operating Models Shaping
              AI-Enabled Customer Journeys
            </div>
          </div>

          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 bg-[#C8A855] text-[#181B3C] px-2 py-[3px] rounded-full text-[8px] font-bold uppercase tracking-[0.15em]">
            <svg
              width="7"
              height="7"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M8 5v14l11-7z" />
            </svg>

            Watch now
          </div>
        </div>
      </div>

      {/* Interview profiles */}
      <div className="px-5 pt-3">
        <div
          className="text-[8px] font-bold uppercase tracking-[0.18em] mb-2"
          style={{ color: TEAL }}
        >
          About this interview
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            {
              img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80",
              name: "Ravinder Rana",
              role: "EVP, Chief Business Officer",
            },
            {
              img: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=80&q=80",
              name: "Shanmy Sharma",
              role: "Partner, Everest Group",
            },
          ].map((p) => (
            <div
              key={p.name}
              className="flex items-center gap-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.img}
                alt=""
                className="h-7 w-7 rounded-full object-cover shrink-0"
              />

              <div className="min-w-0">
                <div
                  className="text-[9px] font-semibold leading-tight"
                  style={{ color: INK }}
                >
                  {p.name}
                </div>

                <div
                  className="text-[7px] mt-0.5"
                  style={{
                    color: "rgba(24, 27, 60, 0.55)",
                  }}
                >
                  {p.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights heading */}
      <div className="px-5 pt-4 pb-2">
        <div
          className="text-[11px] font-semibold"
          style={{ color: INK }}
        >
          Here for today, and tomorrow.
        </div>

        <div
          className="text-[8px] mt-0.5"
          style={{
            color: "rgba(24, 27, 60, 0.55)",
          }}
        >
          Access industry-leading research, insights, and opinions.
        </div>
      </div>

      {/* Editorial cards */}
      <div className="px-5 pb-5 grid grid-cols-5 gap-2">
        {/* Large featured card */}
        <div
          className="col-span-3 rounded-lg overflow-hidden flex flex-col"
          style={{
            background: "white",
            border: "1px solid rgba(24, 27, 60, 0.08)",
          }}
        >
          <div
            className="relative w-full"
            style={{ aspectRatio: "16 / 10" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=320&q=80"
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />

            <div className="absolute bottom-2 right-2 bg-white text-[#181B3C] px-2 py-0.5 rounded text-[7px] font-bold uppercase tracking-[0.1em]">
              &quot;REAL&quot; Outcome-based Pricing
            </div>
          </div>

          <div className="p-2.5">
            <div
              className="text-[7px] font-bold uppercase tracking-[0.18em]"
              style={{ color: "#6541BB" }}
            >
              Perspective
            </div>

            <div
              className="mt-1 text-[10px] font-semibold leading-tight"
              style={{ color: INK }}
            >
              Outcome-Washing: Are You Paying Your AI Vendor to Keep Your
              Problems Alive?
            </div>
          </div>
        </div>

        {/* Small editorial cards */}
        <div className="col-span-2 flex flex-col gap-2">
          {[
            {
              key: "s1",
              img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=200&q=80",
              hex: TEAL,
              kind: "Research",
              title:
                "Turning AI Ambition into Enterprise-Scale Impact",
            },
            {
              key: "s2",
              img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=200&q=80",
              hex: "#9C2A4C",
              kind: "Article",
              title:
                "More Data Won't Fix Enterprise AI. Operational Knowledge Will.",
            },
            {
              key: "s3",
              img: "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?auto=format&fit=crop&w=200&q=80",
              hex: "#488865",
              kind: "Banking · Case Study",
              title:
                "How a Global Bank Cut Average Handle Time 23% with Blended CX + AI",
            },
          ].map((c) => (
            <div
              key={c.key}
              className="rounded-md overflow-hidden flex gap-2 items-stretch"
              style={{
                background: "white",
                border:
                  "1px solid rgba(24, 27, 60, 0.08)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={c.img}
                alt=""
                className="h-full w-[48px] object-cover shrink-0"
              />

              <div className="flex-1 py-1.5 pr-2">
                <div
                  className="text-[6.5px] font-bold uppercase tracking-[0.15em]"
                  style={{ color: c.hex }}
                >
                  {c.kind}
                </div>

                <div
                  className="mt-0.5 text-[8px] leading-[1.3] font-medium"
                  style={{ color: INK }}
                >
                  {c.title}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}