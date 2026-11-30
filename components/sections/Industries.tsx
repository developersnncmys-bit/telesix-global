"use client";

import WorldMapBackground from "../WorldMapBackground";

type Industry = { name: string; icon: () => React.ReactElement };

const industries: Industry[] = [
  { name: "E-commerce and D2C", icon: Bag },
  { name: "Banking and financial services", icon: Bank },
  { name: "Healthcare", icon: Heart },
  { name: "Travel and hospitality", icon: Plane },
  { name: "SaaS and technology", icon: Cloud },
  { name: "Logistics", icon: Truck },
  { name: "Telecom", icon: Signal },
  { name: "EdTech", icon: Cap },
  { name: "Retail", icon: Store },
  { name: "Utilities and energy", icon: Bolt },
];

export default function Industries() {
  return (
    <section className="relative bg-light-bg py-24">
      <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        <h2 className="headline text-[40px] md:text-[56px] text-navy-950">
          Built for the industries <span className="text-brand-blue/80 font-light">that never close.</span>
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          {industries.map(({ name, icon: Icon }) => (
            <span
              key={name}
              className="inline-flex items-center gap-2 rounded-full border border-navy-950/10 bg-navy-950/5 px-4 py-2 text-sm text-navy-950/85"
            >
              <span className="text-navy-950 flex items-center">
                <Icon />
              </span>
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Small outline icons, drawn in currentColor so they inherit the black text color */
function Bag() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 7h12l-1 13H7L6 7Z" />
      <path d="M9 7a3 3 0 1 1 6 0" />
    </svg>
  );
}
function Bank() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10 12 4l9 6" />
      <path d="M5 10v8M19 10v8M9 10v8M15 10v8" />
      <path d="M3 20h18" />
    </svg>
  );
}
function Heart() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 10c0 5.65-7 10-7 10Z" />
    </svg>
  );
}
function Plane() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 16l20-7-7 13-3-6-6-2 3-2-3-2" />
    </svg>
  );
}
function Cloud() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.2A4 4 0 0 1 18 18H7Z" />
    </svg>
  );
}
function Truck() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="17" cy="18" r="1.6" />
    </svg>
  );
}
function Signal() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 20h18" />
      <path d="M5 16l4 4M9 12l8 8M13 8l8 8" />
    </svg>
  );
}
function Cap() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 10 12 5l10 5-10 5-10-5Z" />
      <path d="M6 12v4c0 1 2.5 2.5 6 2.5s6-1.5 6-2.5v-4" />
    </svg>
  );
}
function Store() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8l2-4h14l2 4" />
      <path d="M4 8v12h16V8" />
      <path d="M8 20v-5h8v5" />
    </svg>
  );
}
function Bolt() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 3 4 14h7l-1 7 9-11h-7l1-7Z" />
    </svg>
  );
}
