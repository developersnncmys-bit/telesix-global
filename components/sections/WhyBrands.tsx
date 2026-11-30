"use client";

import WorldMapBackground from "../WorldMapBackground";

const points = [
  {
    num: "01",
    title: "One point of contact",
    body: "A dedicated delivery manager owns your account, from transition to every weekly report.",
  },
  {
    num: "02",
    title: "A named AI capability",
    body: "AI that reads, routes and resolves, working alongside trained people, not instead of them.",
  },
  {
    num: "03",
    title: "Outcome based pricing",
    body: "Pay for results such as resolved conversations and qualified leads, not just seats.",
  },
  {
    num: "04",
    title: "Fast transition",
    body: "A clear week-by-week ramp-up plan, so your customers never feel the switch.",
  },
  {
    num: "05",
    title: "Quality you can measure",
    body: "Satisfaction, resolution time and first contact resolution, reported every week.",
  },
  {
    num: "06",
    title: "Security by design",
    body: "Controlled access, clean-desk floors and careful data handling in every process.",
  },
];

export default function WhyBrands() {
  return (
    <section className="relative bg-light-bg overflow-hidden py-28">
      <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex items-end justify-between">
          <h2 className="headline text-[44px] md:text-[64px] text-navy-950">
            Why brands<br />choose <span className="text-brand-blue">Telesix.</span>
          </h2>
          <div className="text-[10px] tracking-[0.22em] text-navy-950/50 uppercase hidden md:block">
            New York · 11:04 AM | Gurugram · 9:34 PM
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-10 border-t border-navy-950/10 pt-10">
          {points.map((p) => (
            <div key={p.num} className="flex gap-7 pb-6 border-b border-navy-950/10 last:border-b-0">
              <div className="text-brand-blue/70 text-[44px] font-light tabular-nums leading-none mt-1">
                {p.num}
              </div>
              <div>
                <h3 className="text-navy-950 font-semibold text-[22px] leading-tight">{p.title}</h3>
                <p className="mt-3 text-navy-950/60 text-[14px] leading-relaxed max-w-lg">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
