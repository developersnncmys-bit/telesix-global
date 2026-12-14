"use client";

import { motion, useAnimation } from "framer-motion";
import { useEffect, useRef } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

const PILLARS = [
  {
    title: "Deep sector expertise",
    hex: "#3D50D0",
    statBig: "1:1",
    statSub: "Dedicated ops lead per vertical.",
    icon: LayersIcon,
  },
  {
    title: "Process excellence",
    hex: "#C8A855",
    statBig: "ISO 9001",
    statSub: "2015 standard aligned end-to-end.",
    icon: FlowIcon,
  },
  {
    title: "Applied AI, in production",
    hex: "#6541BB",
    statBig: "48%",
    statSub: "Routine volume AI-resolved today.",
    icon: SparkIcon,
  },
  {
    title: "One accountable owner",
    hex: "#488865",
    statBig: "Weekly",
    statSub: "Scorecard to your named sponsor.",
    icon: PersonIcon,
  },
];

export default function ValuePillars() {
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
      className="relative py-12 lg:py-16 overflow-hidden bg-transparent rounded-none"
      style={{
        borderRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
      }}
    >
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">

        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="flex flex-col items-center text-center"
        >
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
            className="headline text-[36px] md:text-[48px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-white max-w-[1100px]"
            style={{ fontWeight: 600 }}
          >
            {Array.from(
              "People, process, technology — orchestrated as one."
            ).map((char, i) => (
              <motion.span
                key={i}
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
          </motion.h2>
        </motion.div>

        {/* Four frosted white glass cards */}
        <div className="mt-8 lg:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((p, i) => {
            const Icon = p.icon;

            return (
              <motion.div
                key={p.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                variants={{
                  hidden: {
                    opacity: 0,
                    y: 70,
                    scale: 0.88,
                    filter: "blur(14px)",
                  },
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    filter: "blur(0px)",
                    transition: {
                      duration: 1.1,
                      delay: i * 0.16,
                      ease: [0.16, 1, 0.3, 1],
                      staggerChildren: 0.12,
                      delayChildren: i * 0.16 + 0.35,
                    },
                  },
                }}
                className="group relative rounded-[28px] overflow-hidden flex flex-col items-center justify-center p-6 h-[170px]"
                style={{
                  background:
                    "linear-gradient(145deg, rgba(20,30,70,0.28) 0%, rgba(10,18,50,0.32) 100%)",

                  border:
                    "1px solid rgba(255,255,255,0.18)",

                  backdropFilter: "blur(28px) saturate(140%)",
                  WebkitBackdropFilter: "blur(28px) saturate(140%)",

                  boxShadow:
                    "0 8px 32px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -1px 0 rgba(255,255,255,0.06)",
                }}
                whileHover={{
                  y: -4,
                  borderColor: "rgba(255,255,255,0.4)",
                  boxShadow:
                    "0 18px 44px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -1px 0 rgba(255,255,255,0.12)",
                  transition: { duration: 0.4, ease: EASE },
                }}
              >
                {/* Subtle glass reflection — top edge only, does not wash icons */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1/2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 100%)",
                  }}
                />

                {/* Gradient icon */}
                <motion.div
                  className="relative z-10"
                  variants={{
                    hidden: { opacity: 0, y: 20, scale: 0.6 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      transition: {
                        duration: 0.8,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    },
                  }}
                >
                  <Icon />
                </motion.div>

                {/* Card title */}
                <motion.div
                  className="relative z-10 mt-4 text-white text-[16px] font-semibold text-center leading-tight"
                  variants={{
                    hidden: { opacity: 0, y: 14 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: 0.7,
                        ease: [0.16, 1, 0.3, 1],
                      },
                    },
                  }}
                >
                  {p.title}
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Statistics */}
        <div className="mt-10 lg:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.statBig}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={{
                hidden: {
                  opacity: 0,
                  y: 60,
                  scale: 0.9,
                  filter: "blur(10px)",
                },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                  transition: {
                    duration: 1,
                    delay: i * 0.14,
                    ease: [0.16, 1, 0.3, 1],
                    staggerChildren: 0.14,
                    delayChildren: i * 0.14 + 0.25,
                  },
                },
              }}
              className="flex flex-col items-center text-center px-2"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 24, scale: 0.85 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    transition: {
                      duration: 0.8,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  },
                }}
                className="text-white text-[38px] lg:text-[44px] font-extrabold leading-none mb-3"
                style={{
                  fontFamily:
                    "var(--font-hero), system-ui, sans-serif",
                }}
              >
                {p.statBig}
              </motion.div>

              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: 0.7,
                      ease: [0.16, 1, 0.3, 1],
                    },
                  },
                }}
                className="text-white/70 text-[13px] leading-[1.5] font-light max-w-[200px]"
              >
                {p.statSub}
              </motion.p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Gradient definition shared by the icons */

function GradStroke({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient
        id={id}
        x1="0"
        y1="0"
        x2="1"
        y2="1"
      >
        <stop offset="0%" stopColor="#5B8DEF" />
        <stop offset="100%" stopColor="#6EC5D8" />
      </linearGradient>
    </defs>
  );
}

/* Deep sector expertise icon */

function LayersIcon() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 48 48"
      fill="none"
      stroke="url(#vp-grad-layers)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GradStroke id="vp-grad-layers" />

      <path d="M24 6 6 15l18 9 18-9-18-9z" />
      <path d="M6 33l18 9 18-9" />
      <path d="M6 24l18 9 18-9" />
    </svg>
  );
}

/* Process excellence icon */

function FlowIcon() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 48 48"
      fill="none"
      stroke="url(#vp-grad-flow)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GradStroke id="vp-grad-flow" />

      <rect
        x="6"
        y="6"
        width="12"
        height="12"
        rx="2"
      />

      <rect
        x="30"
        y="6"
        width="12"
        height="12"
        rx="2"
      />

      <rect
        x="18"
        y="30"
        width="12"
        height="12"
        rx="2"
      />

      <path d="M12 18v6h24v-6M24 24v6" />
    </svg>
  );
}

/* Applied AI icon */

function SparkIcon() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 48 48"
      fill="none"
      stroke="url(#vp-grad-spark)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GradStroke id="vp-grad-spark" />

      <path d="M24 6l3.6 10.4L38 20l-10.4 3.6L24 34l-3.6-10.4L10 20l10.4-3.6L24 6z" />

      <path d="M37 32l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4 1.4-4z" />
    </svg>
  );
}

/* Accountable owner icon */

function PersonIcon() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 48 48"
      fill="none"
      stroke="url(#vp-grad-person)"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GradStroke id="vp-grad-person" />

      <circle cx="24" cy="17" r="7" />

      <path d="M9 42c0-8 7-15 15-15s15 7 15 15" />
    </svg>
  );
}