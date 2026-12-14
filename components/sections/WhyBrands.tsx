"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const points = [
  {
    num: "01",
    title: "Single accountable owner",
    body:
      "One named delivery manager owns your SLA from transition to the weekly scorecard — no vendor-management overhead, no finger-pointing across teams.",
    proof: "One owner. One invoice.",
    icon: OwnerIcon,
  },
  {
    num: "02",
    title: "Enterprise AI, in production",
    body:
      "Our AI resolves customer conversations and processes transactions today, in regulated industries — with full audit trails and human-in-the-loop by default.",
    proof: "Human expertise. AI scale.",
    icon: AIIcon,
  },
  {
    num: "03",
    title: "Outcome-based commercials",
    body:
      "Pricing tied to resolved conversations, qualified leads and processed records — so you pay for what moved the business, not for chairs filled.",
    proof: "You buy outcomes, not hours.",
    icon: OutcomeIcon,
  },
  {
    num: "04",
    title: "Live inside a quarter",
    body:
      "A measured week-by-week transition plan with named milestones and clean handovers at each stage. No big-bang cutovers, no unmonitored risk.",
    proof: "90 days to steady-state.",
    icon: CalendarIcon,
  },
  {
    num: "05",
    title: "Weekly scorecard, not quarterly review",
    body:
      "Satisfaction, resolution time and first-contact resolution reported every week to your named sponsor — with a monthly outcome narrative you can take upstairs.",
    proof: "Weekly sign-off. Monthly narrative.",
    icon: AnalyticsIcon,
  },
  {
    num: "06",
    title: "Compliance-first, from day one",
    body:
      "Clean-desk floors, role-based access, SOC 2 and ISO-aligned controls and sector-specific governance — baked into the delivery pattern, not retro-fitted later.",
    proof: "Governance before go-live.",
    icon: ShieldIcon,
  },
];

export default function WhyBrands() {
  return (
    <section
      className="relative isolate py-16 lg:py-20"
      style={{
        background: `
          radial-gradient(
            ellipse at 50% 10%,
            rgba(61, 80, 208, 0.08),
            transparent 60%
          ),
          linear-gradient(
            160deg,
            #FFFFFF 0%,
            #e4e8fa 50%,
            #adc2eb 100%
          )
        `,
      }}
    >
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center"
        >
          <div
            className="text-eyebrow mb-5"
            style={{ color: "#0B1221" }}
          >
            Why Telesix
          </div>

          <h2
            className="headline text-[44px] md:text-[64px] lg:text-[72px] text-[#0B1221] leading-[1.02] tracking-[-0.02em] max-w-[1100px]"
            style={{ fontWeight: 800 }}
          >
            Why brands choose{" "}
            <span className="font-extrabold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent">
              Telesix.
            </span>
          </h2>

          <p className="mt-5 text-[16px] md:text-[18px] leading-snug text-[#0B1221]/70">
            &ldquo;Six reasons, one accountable partner.&rdquo;
          </p>

          <p className="mt-6 text-black text-[15px] md:text-[16px] leading-[1.7] max-w-[680px] font-medium">
            Enterprises pick Telesix when they want human expertise and
            intelligent automation held together by one named owner — and
            the six reasons below are how that promise shows up, week after
            week.
          </p>
        </motion.div>

        {/* Six reason cards */}
        <div className="mt-12 lg:mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {points.map((p, i) => {
            const Icon = p.icon;

            return (
              <motion.article
                key={p.num}
                initial={{
                  opacity: 0,
                  y: 50,
                  scale: 0.93,
                  filter: "blur(10px)",
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  duration: 0.95,
                  delay: (i % 3) * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="
                  group
                  relative
                  flex
                  flex-col
                  h-full
                  min-h-[260px]
                  rounded-[10px]
                  p-6
                  lg:p-7
                  bg-white/70
                  backdrop-blur-[12px]
                  border
                  border-[#3D50D0]/20
                  hover:border-[#3D50D0]
                  hover:bg-[#3D50D0]
                  transition-colors
                  duration-300
                "
              >
                {/* Circular icon container */}
                <div
                  className="
                    flex
                    items-center
                    justify-center
                    w-[52px]
                    h-[52px]
                    rounded-full
                    shrink-0
                    mb-5
                    bg-[#3D50D0]/10
                    text-[#3D50D0]
                    group-hover:bg-white
                    group-hover:text-[#3D50D0]
                    transition-colors
                    duration-300
                  "
                >
                  <Icon />
                </div>

                {/* Card title */}
                <h3
                  className="
                    text-[#0B1221]
                    group-hover:text-white
                    font-semibold
                    text-[19px]
                    leading-[1.3]
                    mb-3
                    transition-colors
                    duration-300
                  "
                >
                  {p.title}
                </h3>

                {/* Card description */}
                <p
                  className="
                    text-black
                    group-hover:text-white
                    text-[14px]
                    leading-[1.7]
                    font-medium
                    flex-1
                    transition-colors
                    duration-300
                  "
                >
                  {p.body}
                </p>

                {/* Proof statement */}
                <div className="mt-6 flex items-center justify-between gap-3">
                  <span
                    className="
                      text-[12px]
                      font-medium
                      leading-[1.5]
                      text-[#0B1221]
                      group-hover:text-white
                      transition-colors
                      duration-300
                    "
                  >
                    {p.proof}
                  </span>

                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="
                      shrink-0
                      text-[#0B1221]
                      group-hover:text-white
                      group-hover:translate-x-1
                      transition-all
                      duration-300
                    "
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Brand signature strip */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          whileInView={{ opacity: 1, scaleX: 1 }}
          viewport={{ once: true }}
          transition={{
            duration: 0.8,
            delay: 0.15,
            ease: EASE,
          }}
          className="mt-12 flex items-center justify-center origin-center"
        >
          <div className="flex gap-[3px] rounded-full overflow-hidden w-[220px] h-[4px]">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className="flex-1"
                style={{
                  background: "rgba(61, 80, 208, 0.55)",
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------
   Icons
--------------------------------------- */

function OwnerIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="7" r="4" />
      <path d="M3 21v-2a7 7 0 0 1 12-5" />
      <path d="m15 19 3 3 5-6" />
    </svg>
  );
}

function AIIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="5" width="14" height="14" rx="3" />
      <rect x="9" y="9" width="6" height="6" rx="1" />
      <path d="M9 2v3M15 2v3M9 19v3M15 19v3" />
      <path d="M2 9h3M2 15h3M19 9h3M19 15h3" />
    </svg>
  );
}

function OutcomeIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
      <path d="m12 12 8-8" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
      <path d="m8 15 3 3 5-5" />
    </svg>
  );
}

function AnalyticsIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 3v18h18" />
      <path d="M7 16v-4M12 16V8M17 16V5" />
      <path d="m6 8 5-4 5 1 5-3" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 2 9 4v6c0 5-4 9-9 10-5-1-9-5-9-10V6l9-4Z" />
      <path d="m8 12 3 3 5-5" />
    </svg>
  );
}