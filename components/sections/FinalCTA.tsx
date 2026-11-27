"use client";

export default function FinalCTA() {
  return (
    <section
      id="enquiry"
      className="relative pt-20 pb-24 overflow-hidden"
    >
      {/* Background is provided by the shared GradientBackground */}
      <div className="absolute inset-0 dotted-bg opacity-30" />
      <div className="relative mx-auto max-w-[900px] px-6 text-center">
        {/*
          The big clock here is the ClockWidget itself — it flies in from the
          top-right and docks at this reserved slot. We keep a spacer so the
          layout below doesn't jump as the clock arrives.
        */}
        <div id="enquiry-clock-slot" className="relative mx-auto h-[260px] w-[220px] mb-10" />

        <h2 className="headline text-[44px] md:text-[64px] text-white">
          Ready for support<br />
          <span className="text-brand-sky/80 font-light">that never sleeps?</span>
        </h2>
        <p className="mt-6 max-w-md mx-auto text-white/55 text-sm leading-relaxed">
          Tell us four things. We will come back with a clear plan and a transparent quote.
        </p>
        <div className="mt-6 flex items-center justify-center flex-wrap gap-2">
          {["Industry", "Team size", "Geography", "Timeline"].map((n) => (
            <span key={n} className="chip">
              {n}
            </span>
          ))}
        </div>
        <div className="mt-8">
          <a className="btn-primary">Start your enquiry</a>
        </div>
      </div>
    </section>
  );
}
