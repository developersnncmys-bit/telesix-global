"use client";

import { motion } from "framer-motion";

export default function LifeAtTelesix() {
  return (
    <section
      data-nav-theme="dark"
      className="relative py-20 lg:py-28 overflow-hidden"
      style={{
        background: `
          radial-gradient(
            65% 55% at 15% 100%,
            rgba(67, 122, 143, 0.25) 0%,
            transparent 70%
          ),
          radial-gradient(
            60% 50% at 85% 100%,
            rgba(101, 65, 187, 0.22) 0%,
            transparent 70%
          ),
          linear-gradient(
            180deg,
            #040143 0%,
            #0B1A5C 40%,
            #1A3B8E 100%
          )
        `,
        color: "#FFFFFF",
      }}
    >
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">

        {/* Closing CTA */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95, filter: "blur(10px)" }}
          whileInView={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center text-center gap-10"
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
              color: "#FFFFFF",
            }}
          >
            Take your{" "}
            <span
              className="
                bg-gradient-to-r
                from-[#7FB8CE]
                to-[#9BAEE6]
                bg-clip-text
                text-transparent
                pb-[0.1em]
              "
            >
              next step
            </span>
          </h3>

          {/* CTA buttons — centered below heading */}
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">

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
                text-[#0B1221]
                bg-white
                hover:bg-[#F2F4FA]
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
                text-white
                hover:bg-white
                hover:text-[#0B1221]
                transition-colors
              "
              style={{
                borderColor: "rgba(255, 255, 255, 0.4)",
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