"use client";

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

function ServiceCard({
  capability,
}: {
  capability: Capability;
}) {
  const Icon = capability.icon;

  return (
    <article
      className="group relative w-full min-w-0 min-h-[175px] overflow-hidden rounded-[18px] border border-white/80 p-5 lg:p-6 flex flex-col backdrop-blur-xl transition-all duration-500 hover:border-[#3D50D0]/25 hover:-translate-y-1"
      style={{
        background:
          "linear-gradient(145deg, rgba(255,255,255,0.78), rgba(255,255,255,0.40))",
        boxShadow:
          "0 4px 20px rgba(11,18,33,0.035), inset 0 1px 0 rgba(255,255,255,0.85)",
      }}
    >
      {/* Glass reflection */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(ellipse at top left, rgba(61,80,208,0.08), transparent 75%)",
        }}
      />

      {/* Card content */}
      <div className="relative flex flex-col flex-1">

        {/* Icon and title */}
        <div className="flex items-center gap-3">

          <div
            className="flex items-center justify-center w-11 h-11 shrink-0 rounded-full text-white transition-transform duration-500 group-hover:scale-105"
            style={{
              background:
                "linear-gradient(145deg, #4263B8, #18376D)",
              boxShadow:
                "inset 0 1px 1px rgba(255,255,255,0.25), 0 3px 8px rgba(24,55,109,0.12)",
            }}
          >
            <Icon />
          </div>

          <h3 className="text-[#0B1221] text-[16px] lg:text-[17px] font-semibold leading-[1.3]">
            {capability.title}
          </h3>

        </div>

        {/* Divider */}
        <div
          className="h-px w-full my-3.5"
          style={{
            background:
              "linear-gradient(90deg, rgba(11,18,33,0.12), rgba(11,18,33,0.025))",
          }}
        />

        {/* Description */}
        <p className="text-[#0B1221]/70 text-[13px] leading-[1.6] mb-4">
          {capability.body}
        </p>

        {/* Explore link */}
        <a
          href="#capabilities"
          aria-label={`Explore ${capability.title}`}
          className="group/link mt-auto self-start inline-flex items-center gap-2 text-[12px] font-medium text-[#0B1221] hover:text-[#3D50D0] transition-colors duration-300"
        >
          Explore Solutions

          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover/link:translate-x-1"
          >
            <path d="M9 18l6-6-6-6" />
            <path d="M15 18l6-6-6-6" />
          </svg>

        </a>

      </div>
    </article>
  );
}

export default function EverythingOneTeam() {
  return (
    <section className="relative isolate overflow-hidden py-12 lg:py-16"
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

      {/* Section container */}
      <div className="relative mx-auto w-full max-w-[1360px] px-6 md:px-8 lg:px-10">

        {/* Section header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-10">

          <div className="lg:col-span-7">

            <div
              className="text-eyebrow mb-5"
              style={{ color: "#0B1221" }}
            >
              What we do
            </div>

            <h2
              className="headline text-[40px] md:text-[52px] lg:text-[60px] leading-[1.03] tracking-[-0.02em]"
              style={{
                color: "#0b0b0b",
                fontWeight: 800,
              }}
            >
              Six services,{" "}
              <span className="font-extrabold bg-gradient-to-r from-[#3D50D0] to-[#488865] bg-clip-text text-transparent">
                delivered as one.
              </span>
            </h2>

          </div>

          <div className="lg:col-span-5 lg:pl-8">

            <p className="text-[#0B1221]/70 text-[15px] leading-[1.7] max-w-[460px] font-light">
              The six capabilities most enterprises buy from
              three different partners — contact centre, AI,
              back-office, automation, trust &amp; safety,
              analytics — run end-to-end by one named Telesix
              team, with one SLA, one invoice and one weekly
              scorecard.
            </p>

          </div>

        </div>

        {/* Main layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1.15fr] gap-4 lg:gap-5 items-stretch">

          {/* Left three cards */}
          <div className="grid grid-rows-3 gap-4 min-w-0 lg:col-start-1 lg:row-start-1">

            {capabilities.slice(0, 3).map((capability) => (
              <ServiceCard
                key={capability.num}
                capability={capability}
              />
            ))}

          </div>

          {/* Centre image */}
          <div className="group relative overflow-hidden rounded-[18px] min-w-0 min-h-[320px] md:col-span-2 md:min-h-[380px] lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:min-h-0 bg-[#DCE5F0] border border-white/70">

            <img
              src="/capabilities-team.webp"
              alt="Business professionals collaborating in a modern office"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-1000 group-hover:scale-105"
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0B1221]/10 via-transparent to-white/5"
            />

          </div>

          {/* Right three cards */}
          <div className="grid grid-rows-3 gap-4 min-w-0 lg:col-start-3 lg:row-start-1">

            {capabilities.slice(3, 6).map((capability) => (
              <ServiceCard
                key={capability.num}
                capability={capability}
              />
            ))}

          </div>

        </div>

      </div>

    </section>
  );
}

/* SVG Icons */

function Headset() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2" y="14" width="5" height="6" rx="1.5" />
      <rect x="17" y="14" width="5" height="6" rx="1.5" />
    </svg>
  );
}

function Spark() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
    </svg>
  );
}

function Transact() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 7h18l-4-4" />
      <path d="M21 17H3l4 4" />
    </svg>
  );
}

function Gears() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
    </svg>
  );
}

function Shield() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2l9 4v6c0 5-3.8 9.3-9 10-5.2-.7-9-5-9-10V6l9-4z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function Bars() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20V10M10 20V4M16 20v-8M22 20h-20" />
    </svg>
  );
}