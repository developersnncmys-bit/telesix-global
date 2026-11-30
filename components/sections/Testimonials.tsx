"use client";

import WorldMapBackground from "../WorldMapBackground";

const quotes = [
  {
    quote:
      "Within weeks, Telesix was handling our chat and email queues end to end. The AI clears the simple questions and their team takes the rest.",
    role: "VP, Customer experience",
    co: "D2C brand, United States",
  },
  {
    quote:
      "They took over our L1 and L2 technical support with a transition plan we could actually follow. Resolution times keep going down.",
    role: "Head of support",
    co: "SaaS company, United States",
  },
  {
    quote:
      "Pricing tied to outcomes, not seats, keeps everyone focused on what matters: resolved conversations and qualified leads.",
    role: "Chief operating officer",
    co: "Services company, United Kingdom",
  },
];

export default function Testimonials() {
  return (
    <section className="relative bg-light-bg py-24">
      <WorldMapBackground className="absolute inset-0 w-full h-full" dotFill="#0a1a40" dotOpacity={0.045} />
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex items-end justify-between mb-10">
          <h2 className="headline text-[40px] md:text-[56px] text-navy-950">
            What clients<br /><span className="text-brand-blue/80 font-light">wake up to.</span>
          </h2>
          <div className="text-[10px] tracking-[0.22em] text-navy-950/40 uppercase hidden md:block">
            Sample testimonials
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {quotes.map((q) => (
            <div
              key={q.role}
              className="rounded-2xl bg-white border border-navy-950/5 p-9 min-h-[320px] flex flex-col shadow-[0_10px_30px_-20px_rgba(10,26,64,0.25)]"
            >
              <div className="text-brand-blue text-6xl leading-none">&ldquo;</div>
              <p className="mt-5 text-navy-950/80 text-[17px] leading-relaxed">{q.quote}</p>
              <div className="mt-auto pt-8">
                <div className="text-navy-950 font-semibold text-[16px]">{q.role}</div>
                <div className="text-navy-950/50 text-[13px] mt-1">{q.co}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
