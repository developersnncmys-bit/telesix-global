"use client";

import { RevealGroup, RevealItem } from "@/components/Reveal";

const INK = "#181B3C";
const TEAL = "#7FB8CE";

export default function WhoWeAre() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden bg-transparent">
      <div className="relative mx-auto max-w-[1680px] px-6 lg:px-10">
        <RevealGroup
          className="flex flex-col items-center text-center"
          margin="-100px"
          stagger={0.14}
        >
          <RevealItem
            as="div"
            className="mb-5 text-[11px] font-semibold uppercase"
            style={{
              color: TEAL,
              letterSpacing: "0.3em",
            }}
          >
            Who we are
          </RevealItem>

          <RevealItem
            as="h2"
            y={60}
            blur={12}
            className="text-[34px] md:text-[48px] lg:text-[58px] leading-[1.08] tracking-[-0.02em] font-semibold max-w-[1560px]"
            style={{
              fontFamily: "var(--font-headline), var(--font-hero), system-ui",
              color: "#FFFFFF",
            }}
          >
            Telesix is a global partner that operates where
            <br />
            <span className="font-light" style={{ color: TEAL }}>
              people, process, and AI
            </span>{" "}
            meet.
          </RevealItem>

          <RevealItem
            as="p"
            className="mt-8 text-[16px] md:text-[18px] leading-[1.7] max-w-[1200px] font-medium"
            style={{ color: "rgba(255, 255, 255, 0.78)" }}
          >
            We&apos;re a global digital operations company built for the next
            decade of enterprise work. For nearly two decades we&apos;ve helped
            leading brands run and transform mission-critical customer and
            business operations — responsibly, reliably, and at scale, with one
            accountable team across every function.
          </RevealItem>

          <RevealItem
            as="a"
            y={30}
            blur={6}
            href="#capabilities"
            className="group relative mt-10 inline-flex items-center rounded-full py-3.5 pl-16 pr-8 font-semibold text-[14px] overflow-hidden"
            style={{
              background: "#FFFFFF",
              color: INK,
              boxShadow: "0 12px 28px -12px rgba(255, 255, 255, 0.25)",
            }}
          >
            <span
              className="absolute top-1/2 -translate-y-1/2 h-10 w-10 rounded-full inline-flex items-center justify-center transition-[left] duration-500 ease-out left-[6px] group-hover:left-[calc(100%-46px)]"
              style={{
                background: INK,
                color: "#FFFFFF",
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
              Explore our services & solutions
            </span>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
