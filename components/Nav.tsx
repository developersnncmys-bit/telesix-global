"use client";

import { useEffect, useState } from "react";

const links = ["Services", "AI capability", "Industries", "How we work", "Pricing", "Insights"];

export default function Nav({ theme = "dark" }: { theme?: "dark" | "auto" }) {
  const [light, setLight] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (theme === "auto") {
        const lightZone = document.getElementById("light-zone");
        const dark2 = document.getElementById("dark-again");
        if (lightZone && dark2) {
          const lightTop = lightZone.getBoundingClientRect().top;
          const darkTop = dark2.getBoundingClientRect().top;
          setLight(lightTop < 80 && darkTop > 80);
        }
      }
      const hero = document.getElementById("top");
      if (hero) {
        setScrolled(hero.getBoundingClientRect().bottom <= 80);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [theme]);

  const textClass = light ? "text-navy-950/80" : "text-white/80";
  const hoverClass = light ? "hover:text-navy-950" : "hover:text-white";
  const logoDot = light ? "bg-brand-blue" : "bg-brand-blue";
  const logoText = light ? "text-navy-950" : "text-white";
  const bgClass = scrolled
    ? `${light ? "bg-white/60" : "bg-navy-950/60"} backdrop-blur-md`
    : "bg-transparent";

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${bgClass}`}>
      <div className="w-full px-6 lg:px-10 py-5 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5">
          <span className={`inline-block h-4 w-4 rounded-full ${logoDot} shadow-[0_0_14px_rgba(30,119,255,0.55)]`} />
          <span className={`font-semibold text-[15px] tracking-tight ${logoText}`}>Telesix Global</span>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-[13px]">
          {links.map((l) => (
            <a key={l} href="#" className={`${textClass} ${hoverClass} transition`}>
              {l}
            </a>
          ))}
        </nav>

        <a href="#enquiry" className="btn-primary !py-2 !px-4 text-[13px]">
          Start your enquiry
        </a>
      </div>
    </header>
  );
}
