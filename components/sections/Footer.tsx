"use client";

import WorldMapBackground from "../WorldMapBackground";

export default function Footer() {
  return (
    <footer className="relative bg-navy-950 pt-12 overflow-hidden">
      <WorldMapBackground className="absolute inset-0 w-full h-full" />
      <div className="relative w-full px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 border-t border-white/10 pt-10">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <span className="h-4 w-4 rounded-full bg-brand-blue shadow-[0_0_14px_rgba(30,119,255,0.55)]" />
              <span className="font-semibold text-white">Telesix Global</span>
            </div>
            <p className="text-white/50 text-[13px] leading-relaxed max-w-xs">
              AI-first customer support from Gurugram, India.
              <br />
              Around the clock, for brands worldwide.
            </p>
          </div>

          <FooterCol
            title="Services"
            items={["Customer experience", "AI operations", "Technical support", "Back office and data"]}
          />
          <FooterCol title="Company" items={["About and leadership", "How we work", "Pricing models", "Careers"]} />
          <FooterCol
            title="Contact"
            items={["[Office address], Gurugram, Haryana", "[Email address]", "[Phone number]"]}
          />
        </div>

        <div className="mt-10 pb-6 flex items-center justify-between text-[10px] tracking-[0.22em] text-white/40 uppercase">
          <span>© 2026 Telesix Global · Privacy policy · Terms · Data protection</span>
        </div>

        {/* huge wordmark watermark */}
        <div className="relative h-[180px] overflow-hidden">
          <div
            className="absolute inset-x-0 -top-10 text-center font-semibold select-none"
            style={{
              fontSize: "220px",
              lineHeight: "1",
              color: "transparent",
              WebkitTextStroke: "1px rgba(255,255,255,0.08)",
              letterSpacing: "-0.04em",
            }}
          >
            Telesix
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <div className="text-eyebrow mb-4">{title}</div>
      <ul className="space-y-2.5">
        {items.map((i) => (
          <li key={i} className="text-white/70 text-[13px] hover:text-white transition cursor-pointer">
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}
