"use client";

import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";

const capabilities = [
  {
    num: "01",
    title: "Contact Centre & CX",
    body: "Seamless customer experiences across voice, chat, email and social channels.",
    icon: Headset,
  },
  {
    num: "02",
    title: "Artificial Intelligence",
    body: "Intelligent AI solutions working alongside human teams to improve enterprise operations.",
    icon: Spark,
  },
  {
    num: "03",
    title: "Transaction Processing",
    body: "High-volume transactions processed with accuracy, speed and accountability.",
    icon: Transact,
  },
  {
    num: "04",
    title: "Digital Transformation & Automation",
    body: "Transform manual processes into connected, intelligent and efficient workflows.",
    icon: Gears,
  },
  {
    num: "05",
    title: "Trust, Safety & Compliance",
    body: "Protect your business with built-in governance, compliance and trusted operations.",
    icon: Shield,
  },
  {
    num: "06",
    title: "Analytics & Intelligence",
    body: "Turn enterprise data into actionable insights and measurable business outcomes.",
    icon: Bars,
  },
];

type Capability = (typeof capabilities)[number];

/* Service card */

function ServiceCard({
  capability,
}: {
  capability: Capability;
}) {
  const Icon = capability.icon;

  return (
    <article
      className="
        group relative isolate
        w-full min-w-0 min-h-[220px]
        overflow-hidden rounded-[6px]
        border border-[#3D50D0]/[0.14]
        p-6 lg:p-7
        flex flex-col items-start
        transition-all duration-500 ease-out
        hover:border-[#3D50D0]
        hover:shadow-[0_15px_35px_rgba(61,80,208,0.18)]
        focus-within:border-[#3D50D0]
      "
    >
      {/* Sapphire hover background */}
      <div
        aria-hidden="true"
        className="
          absolute inset-0 -z-10
          opacity-0
          group-hover:opacity-100
          group-focus-within:opacity-100
          transition-opacity duration-500
        "
        style={{
          background:
            "linear-gradient(145deg, #3D50D0 0%, #3042B8 100%)",
        }}
      />

      {/* Outline icon */}
      <div
        className="
          mb-4
          flex items-center justify-center
          w-12 h-12
          text-[#3D50D0]
          group-hover:text-white
          group-focus-within:text-white
          transition-colors duration-500
        "
      >
        <Icon />
      </div>

      {/* Service title */}
      <h3
        className="
          text-[#0B1221]
          text-[18px] lg:text-[19px]
          font-semibold
          leading-[1.3]
          mb-2.5
          group-hover:text-white
          group-focus-within:text-white
          transition-colors duration-500
        "
      >
        {capability.title}
      </h3>

      {/* Description */}
      <p
        className="
          text-black
          text-[14px]
          font-medium
          leading-[1.65]
          mb-5
          group-hover:text-white/90
          group-focus-within:text-white/90
          transition-colors duration-500
        "
      >
        {capability.body}
      </p>

      {/* Explore button */}
      <a
        href="#capabilities"
        aria-label={`Explore ${capability.title}`}
        className="
          group/link
          mt-auto self-start
          inline-flex items-center gap-2
          rounded-full
          bg-[#3D50D0]/[0.07]
          px-4 py-2
          text-[12px] font-medium
          text-[#3D50D0]
          group-hover:bg-white
          group-hover:text-[#3D50D0]
          group-focus-within:bg-white
          group-focus-within:text-[#3D50D0]
          transition-all duration-500
        "
      >
        Explore Solutions

        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="
            transition-transform duration-300
            group-hover/link:translate-x-1
          "
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </a>
    </article>
  );
}

/* Main section */

export default function EverythingOneTeam() {
  return (
    <section
      className="relative isolate overflow-hidden py-14 lg:py-20"
      style={{
        background: `
          radial-gradient(
            ellipse at 15% 80%,
            rgba(61, 80, 208, 0.08),
            transparent 50%
          ),
          linear-gradient(
            135deg,
            #FFFFFF 0%,
            #F5F7FF 50%,
            #E4EDFF 100%
          )
        `,
      }}
    >
      <div className="relative mx-auto w-full max-w-[1360px] px-6 md:px-8 lg:px-10">

        {/* Centred section heading */}
        <RevealGroup
          className="flex flex-col items-center text-center mb-10 lg:mb-14"
          margin="-100px"
          stagger={0.14}
        >
          {/* Eyebrow */}
          <RevealItem
            as="div"
            className="text-eyebrow mb-4"
            style={{ color: "#0B1221" }}
          >
            What we do
          </RevealItem>

          {/* Main heading */}
          <RevealItem
            as="h2"
            y={60}
            blur={12}
            className="
              headline
              text-[40px]
              md:text-[52px]
              lg:text-[60px]
              leading-[1.03]
              tracking-[-0.02em]
              text-[#0B1221]
              max-w-[1100px]
            "
            style={{
              fontWeight: 800,
            }}
          >
            Six services,{" "}
            <span
              className="
                font-extrabold
                bg-gradient-to-r
                from-[#3D50D0]
                to-[#488865]
                bg-clip-text
                text-transparent
              "
            >
              delivered as one.
            </span>
          </RevealItem>

          {/* Section description */}
          <RevealItem
            as="p"
            className="
              mt-5
              text-black
              font-medium
              text-[15px]
              leading-[1.75]
              max-w-[760px]
            "
          >
            The six capabilities most enterprises buy from
            three different partners — contact centre, AI,
            back-office, automation, trust &amp; safety,
            analytics — run end-to-end by one named Telesix
            team, with one SLA, one invoice and one weekly
            scorecard.
          </RevealItem>

        </RevealGroup>

        {/* Main three-column layout */}
        <div
          className="
            grid
            grid-cols-1
            md:grid-cols-2
            lg:grid-cols-[1fr_1.05fr_1fr]
            gap-5 lg:gap-8
            items-stretch
          "
        >

          {/* Left three services */}
          <RevealGroup
            className="
              grid grid-rows-3
              gap-3 lg:gap-4
              min-w-0
              lg:col-start-1
              lg:row-start-1
            "
            margin="-80px"
            stagger={0.12}
          >
            {capabilities.slice(0, 3).map((capability) => (
              <RevealItem key={capability.num}>
                <ServiceCard capability={capability} />
              </RevealItem>
            ))}
          </RevealGroup>

          {/* Existing centre image */}
          <Reveal
            y={70}
            blur={12}
            duration={1.1}
            delay={0.15}
            className="
              group relative
              overflow-hidden
              rounded-[18px]
              min-w-0
              min-h-[320px]
              md:col-span-2
              md:min-h-[380px]
              lg:col-span-1
              lg:col-start-2
              lg:row-start-1
              lg:min-h-0
              bg-[#DCE5F0]
              border border-white/70
            "
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/capabilities-team.webp"
              alt="Business professionals collaborating in a modern office"
              loading="lazy"
              className="
                absolute inset-0
                w-full h-full
                object-cover object-center
                transition-transform duration-1000
                group-hover:scale-105
              "
            />

            <div
              aria-hidden="true"
              className="
                absolute inset-0
                pointer-events-none
                bg-gradient-to-t
                from-[#0B1221]/10
                via-transparent
                to-white/5
              "
            />
          </Reveal>

          {/* Right three services */}
          <RevealGroup
            className="
              grid grid-rows-3
              gap-3 lg:gap-4
              min-w-0
              lg:col-start-3
              lg:row-start-1
            "
            margin="-80px"
            stagger={0.12}
            delayChildren={0.15}
          >
            {capabilities.slice(3, 6).map((capability) => (
              <RevealItem key={capability.num}>
                <ServiceCard capability={capability} />
              </RevealItem>
            ))}
          </RevealGroup>

        </div>
      </div>
    </section>
  );
}

/* Contact Centre icon */

function Headset() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 25v-5a16 16 0 0 1 32 0v5" />
      <rect x="5" y="23" width="9" height="14" rx="3" />
      <rect x="34" y="23" width="9" height="14" rx="3" />
      <path d="M38 37v2a5 5 0 0 1-5 5h-7" />
      <rect x="20" y="41" width="7" height="5" rx="2" />
      <path d="M14 15a11 11 0 0 1 20 0" />
    </svg>
  );
}

/* Artificial Intelligence icon */

function Spark() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="12" y="12" width="24" height="24" rx="4" />
      <rect x="18" y="18" width="12" height="12" rx="2" />

      <path d="M18 5v7M24 5v7M30 5v7" />
      <path d="M18 36v7M24 36v7M30 36v7" />
      <path d="M5 18h7M5 24h7M5 30h7" />
      <path d="M36 18h7M36 24h7M36 30h7" />

      <path d="M24 20v8M20 24h8" />
    </svg>
  );
}

/* Transaction Processing icon */

function Transact() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="5" width="25" height="33" rx="3" />
      <path d="M11 13h13M11 19h13M11 25h8" />

      <circle cx="33" cy="33" r="11" />

      <path d="M27 30h12l-3-3" />
      <path d="M39 36H27l3 3" />
    </svg>
  );
}

/* Digital Transformation icon */

function Gears() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="8" />
      <circle cx="24" cy="24" r="3" />

      <rect x="19" y="2" width="10" height="8" rx="2" />
      <rect x="19" y="38" width="10" height="8" rx="2" />
      <rect x="2" y="19" width="8" height="10" rx="2" />
      <rect x="38" y="19" width="8" height="10" rx="2" />

      <path d="M24 10v6M24 32v6" />
      <path d="M10 24h6M32 24h6" />

      <path d="M10 10l8 8M30 30l8 8" />
      <path d="M38 10l-8 8M18 30l-8 8" />
    </svg>
  );
}

/* Trust, Safety & Compliance icon */

function Shield() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M24 3L42 11v12c0 11-8 18-18 22C14 41 6 34 6 23V11L24 3z" />

      <path d="M24 9l12 5v9c0 7-5 13-12 16-7-3-12-9-12-16v-9l12-5z" />

      <path d="M18 24l4 4 9-10" />
    </svg>
  );
}

/* Analytics & Intelligence icon */

function Bars() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="42" height="36" rx="3" />

      <path d="M10 32h28" />

      <rect x="12" y="22" width="5" height="10" rx="1" />
      <rect x="22" y="16" width="5" height="16" rx="1" />
      <rect x="32" y="10" width="5" height="22" rx="1" />

      <path d="M17 45h14M24 40v5" />
      <path d="M11 16l9-6 7 2" />
    </svg>
  );
}