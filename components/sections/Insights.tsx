"use client";

const posts = [
  { date: "Nov 24, 2026", title: "AI agents or human agents? Why the answer is both", tag: "AI OPERATIONS" },
  { date: "Nov 18, 2026", title: "Outcome based pricing, explained for support leaders", tag: "PRICING" },
  { date: "Nov 12, 2026", title: "How to plan a 90-day support transition", tag: "OPERATIONS" },
];

export default function Insights() {
  return (
    <section className="relative py-24">
      {/* Background is provided by the shared GradientBackground */}
      <div className="absolute inset-0 dotted-bg-light opacity-40" />
      <div className="relative mx-auto max-w-[1360px] px-6 lg:px-10">
        <div className="flex items-end justify-between mb-8">
          <h2 className="headline text-[40px] md:text-[56px] text-navy-950">
            What&apos;s changing in<br />
            <span className="text-brand-blue/80 font-light">customer experience.</span>
          </h2>
          <a className="rounded-full border border-navy-950/15 px-4 py-2 text-[12px] text-navy-950/80 hover:bg-navy-950/5">
            View all insights
          </a>
        </div>
        <div className="divide-y divide-navy-950/10 border-t border-b border-navy-950/10">
          {posts.map((p) => (
            <a
              key={p.title}
              className="flex items-center justify-between py-5 hover:bg-navy-950/[0.03] transition cursor-pointer"
            >
              <div className="text-[11px] tracking-[0.2em] text-navy-950/45 uppercase w-28">
                {p.date}
              </div>
              <div className="flex-1 text-navy-950 text-[15px] font-medium">{p.title}</div>
              <div className="text-[10px] tracking-[0.2em] text-navy-950/45">{p.tag}</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
