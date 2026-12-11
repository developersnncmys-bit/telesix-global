"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function LifeAtTelesix() {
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

        {/* Closing CTA */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="
            flex flex-col
            md:flex-row
            md:items-center
            md:justify-between
            gap-8
          "
        >
          {/* Heading */}
          <h3
            className="
              text-[32px]
              md:text-[42px]
              lg:text-[52px]
              leading-[1.03]
              tracking-[-0.02em]
            "
            style={{
              fontFamily: "var(--font-hero), system-ui, sans-serif",
              fontWeight: 700,
              color: "#0B1221",
            }}
          >
            Take your{" "}
            <span
              className="
                bg-gradient-to-r
                from-[#3D50D0]
                to-[#488865]
                bg-clip-text
                text-transparent
                pb-[0.1em]
              "
            >
              next step
            </span>
          </h3>

          {/* CTA buttons */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">

            {/* Primary button */}
            <a
              href="#capabilities"
              className="
                inline-flex
                items-center
                justify-center
                rounded-[10px]
                px-8
                py-3.5
                text-[15px]
                font-semibold
                text-white
                bg-[#0B1221]
                hover:bg-[#1A2340]
                transition-colors
              "
            >
              Explore our services
            </a>

            {/* Secondary button */}
            <a
              href="#enquiry"
              className="
                inline-flex
                items-center
                justify-center
                rounded-[10px]
                px-8
                py-3.5
                text-[15px]
                font-semibold
                border
                text-[#0B1221]
                hover:bg-[#0B1221]
                hover:text-white
                transition-colors
              "
              style={{
                borderColor: "rgba(11, 18, 33, 0.3)",
              }}
            >
              Start your enquiry
            </a>

          </div>
        </motion.div>

      </div>
    </section>
  );
}