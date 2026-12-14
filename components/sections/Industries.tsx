"use client";

import { motion } from "framer-motion";
import type { ReactElement } from "react";

type Industry = {
  name: string;
  spec: string;
  metric: string;
  icon: () => ReactElement;
  hex: string;
};

const INDUSTRIES: Industry[] = [
  {
    name: "Banking & Financial Services",
    spec: "Regulated-grade dispute, fraud and onboarding support — full chain-of-custody auditing.",
    metric: "46% first-contact resolution uplift",
    icon: Bank,
    hex: "#3D50D0",
  },
  {
    name: "Healthcare",
    spec: "HIPAA-aligned patient scheduling, claims and clinical back-office — multilingual, 24/7.",
    metric: "$0 compliance incidents · 36 months",
    icon: Heart,
    hex: "#488865",
  },
  {
    name: "Retail & eCommerce",
    spec: "Peak-season conversation handling, returns and loyalty operations at D2C scale.",
    metric: "57% digital-support scaling",
    icon: Bag,
    hex: "#9C2A4C",
  },
  {
    name: "Technology",
    spec: "L1–L3 technical support, onboarding and renewals for SaaS and consumer tech brands.",
    metric: "38% conversion lift via AI routing",
    icon: Cloud,
    hex: "#6541BB",
  },
  {
    name: "Travel & Hospitality",
    spec: "Disruption-day surge handling, loyalty and refund operations — around the clock, every clock.",
    metric: "95.8% CSAT in 6 months",
    icon: Plane,
    hex: "#437A8F",
  },
  {
    name: "Telecom & Media",
    spec: "Churn-saves, activation and content-moderation operations for carriers and streaming platforms.",
    metric: "22% churn-save improvement",
    icon: Signal,
    hex: "#C8A855",
  },
  {
    name: "Insurance",
    spec: "First-notice-of-loss, claims adjudication and renewals, run with regulated-sector governance.",
    metric: "$1.8M claims automation savings",
    icon: Shield,
    hex: "#3D50D0",
  },
  {
    name: "Energy & Utilities",
    spec: "Outage-response operations, billing dispute handling and field-dispatch coordination at municipal scale.",
    metric: "4-min average outage comms",
    icon: Bolt,
    hex: "#C8A855",
  },
  {
    name: "Logistics & Supply Chain",
    spec: "Shipment-exception handling, carrier reconciliation and back-office processing for 3PL and freight.",
    metric: "99.4% same-day exception clearance",
    icon: Truck,
    hex: "#437A8F",
  },
  {
    name: "Public Sector",
    spec: "Citizen-services contact centres, benefits intake and secure document processing — cleared staff.",
    metric: "Dedicated cleared-staff delivery",
    icon: Gov,
    hex: "#488865",
  },
];

export default function Industries() {
  return (
    <section
      className="relative isolate py-20 lg:py-24 overflow-hidden"
      style={{
        background: `
          radial-gradient(
            ellipse at 85% 80%,
            rgba(61, 80, 208, 0.10),
            transparent 55%
          ),
          linear-gradient(
            145deg,
            #FFFFFF 0%,
            #eff2fe 45%,
            #c9d9fa 100%
          )
        `,
      }}
    >
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.94, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center mb-16"
        >
          <div
            className="text-eyebrow mb-5"
            style={{ color: "#0B1221" }}
          >
            Industries we serve
          </div>

          <h2
            className="headline text-[40px] md:text-[52px] lg:text-[60px] leading-[1.05] tracking-[-0.02em] text-[#0B1221] max-w-[1100px]"
            style={{ fontWeight: 600 }}
          >
            Deep expertise, people, processes and regulated-grade delivery,{" "}
            <span className="font-extrabold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent">
              orchestrated as one.
            </span>
          </h2>

          {/* Updated section description */}
          <p className="mt-6 text-black text-[15px] leading-[1.7] max-w-[620px] font-medium">
            Ten industries where we run named enterprise operations today,
            each with its own sector-specific governance, language mix and
            SLA profile. Built for the complexity of your vertical — not
            adapted to it.
          </p>
        </motion.div>

        {/* Industry cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 items-stretch">
          {INDUSTRIES.map((ind, i) => {
            const Icon = ind.icon;

            return (
              <motion.article
                key={ind.name}
                initial={{
                  opacity: 0,
                  y: 50,
                  scale: 0.92,
                  filter: "blur(10px)",
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  filter: "blur(0px)",
                }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.95,
                  delay: (i % 5) * 0.09,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4, transition: { duration: 0.3 } }}
                className="
                  group
                  relative
                  h-full
                  flex
                  flex-col
                  rounded-[16px]
                  p-6
                  bg-white/65
                  hover:bg-white/85
                  border
                  border-[#3D50D0]/15
                  backdrop-blur-[12px]
                  shadow-[0_2px_0_0_transparent]
                  hover:shadow-[0_2px_0_0_#3D50D0]
                  transition-[background-color,box-shadow]
                  duration-300
                "
              >

                {/* Sapphire icon container */}
                <div
                  className="
                    w-[54px]
                    h-[54px]
                    rounded-[11px]
                    flex
                    items-center
                    justify-center
                    text-white
                    mb-5
                    shrink-0
                    [&>svg]:w-[25px]
                    [&>svg]:h-[25px]
                  "
                  style={{
                    background:
                      "linear-gradient(145deg, #4C66E5 0%, #3D50D0 100%)",
                  }}
                >
                  <Icon />
                </div>

                {/* Industry title */}
                <h3
                  className="
                    text-[#0B1221]
                    font-semibold
                    text-[17px]
                    leading-[1.3]
                    mb-3
                    min-h-[44px]
                  "
                >
                  {ind.name}
                </h3>

                {/* Updated industry description */}
                <p
                  className="
                    text-black
                    text-[13px]
                    leading-[1.65]
                    font-medium
                    mb-6
                    flex-1
                  "
                >
                  {ind.spec}
                </p>

                {/* Outcome metric */}
                <div className="flex items-center justify-between gap-2 mt-auto">
                  <span
                    className="
                      text-[11px]
                      leading-[1.5]
                      font-semibold
                      text-[#0B1221]
                      group-hover:text-[#3D50D0]
                      transition-colors
                      duration-300
                      flex-1
                    "
                  >
                    {ind.metric}
                  </span>

                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="
                      shrink-0
                      text-[#0B1221]
                      group-hover:text-[#3D50D0]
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
      </div>
    </section>
  );
}

/* Industry icons */

function Bank() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 10l9-6 9 6" />
      <path d="M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18" />
    </svg>
  );
}

function Heart() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 7a5.5 5.5 0 0 1 9.5 5c-2.5 4.5-9.5 9-9.5 9z" />
    </svg>
  );
}

function Bag() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h16l-1.5 13a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8L4 7z" />
      <path d="M9 7V5a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

function Cloud() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8H7z" />
    </svg>
  );
}

function Plane() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 3 2 11l7 2 2 7 10-17z" />
    </svg>
  );
}

function Signal() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19h2v2H4zM9 15h2v6H9zM14 11h2v10h-2zM19 6h2v15h-2z" />
    </svg>
  );
}

function Shield() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2l9 4v6c0 5-3.8 9.3-9 10-5.2-.7-9-5-9-10V6l9-4z" />
    </svg>
  );
}

function Bolt() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M13 2 3 14h7l-1 8 11-13h-8l1-7z" />
    </svg>
  );
}

function Truck() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 7h12v10H3zM15 10h4l2 3v4h-6" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="17" cy="18" r="2" />
    </svg>
  );
}

function Gov() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 10h18M5 10l7-7 7 7M6 10v9M10 10v9M14 10v9M18 10v9M3 21h18" />
    </svg>
  );
}