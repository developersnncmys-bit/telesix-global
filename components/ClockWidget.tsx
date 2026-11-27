"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useSimTime } from "./SimTimeContext";

const SMALL = 100;
const BIG = 220;

export default function ClockWidget() {
  const t = useSimTime();
  const [dark, setDark] = useState(true);

  // Progress 0..1 as the FinalCTA section enters the viewport.
  // At 1 the clock is docked in the center slot inside FinalCTA (bigger + repositioned).
  const dockX = useMotionValue(0);
  const dockY = useMotionValue(0);
  const dockScale = useMotionValue(1);
  const dockProgress = useMotionValue(0);

  const sx = useSpring(dockX, { stiffness: 110, damping: 22, mass: 0.6 });
  const sy = useSpring(dockY, { stiffness: 110, damping: 22, mass: 0.6 });
  const sScale = useSpring(dockScale, { stiffness: 110, damping: 22, mass: 0.6 });

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;

      // Theme (dark/light). The light-zone section's own background fades from
      // dark → light across its scroll. Only flip to the light theme once the
      // section has been scrolled deeply enough that the bg is actually light.
      const light = document.getElementById("light-zone");
      const dark2 = document.getElementById("dark-again");
      if (light) {
        const vh = window.innerHeight;
        const lightTop = light.getBoundingClientRect().top;
        // Section is 260vh with bg transition completing around 55% scroll,
        // which corresponds to lightTop ≈ -1.4 * vh. Add small easing.
        let isLight = lightTop < -vh * 1.3;
        if (dark2 && isLight) {
          const darkTop = dark2.getBoundingClientRect().top;
          if (darkTop < vh * 0.5) isLight = false;
        }
        setDark(!isLight);
      }

      // Dock animation toward the FinalCTA slot
      const slot = document.getElementById("enquiry-clock-slot");
      if (!slot) {
        dockX.set(0); dockY.set(0); dockScale.set(1); dockProgress.set(0);
        return;
      }

      const vh = window.innerHeight;
      const slotRect = slot.getBoundingClientRect();

      // Progress ramps up as the slot enters the viewport from the bottom,
      // and stays at 1 while the slot is on screen.
      const start = vh * 0.85;   // slot top at 85% of viewport → start moving
      const end = vh * 0.25;     // slot top at 25% of viewport → fully docked
      const slotTop = slotRect.top;
      let p = 0;
      if (slotTop >= start) p = 0;
      else if (slotTop <= end) p = 1;
      else p = (start - slotTop) / (start - end);

      // Also fade/fly back out if the slot scrolls above the viewport.
      const exitStart = -slotRect.height - 60;
      if (slotTop < exitStart) p = 0;

      dockProgress.set(p);

      // Current fixed position: top-24 right-10 → center at (W-40-50, 96+50)
      const widgetCenterX = window.innerWidth - 40 - SMALL / 2;
      const widgetCenterY = 96 + SMALL / 2;
      // Target: center of the slot in viewport coordinates
      const targetCenterX = slotRect.left + slotRect.width / 2;
      const targetCenterY = slotRect.top + BIG / 2 + 8; // small offset for header padding

      dockX.set((targetCenterX - widgetCenterX) * p);
      dockY.set((targetCenterY - widgetCenterY) * p);
      dockScale.set(1 + (BIG / SMALL - 1) * p);
    };

    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [dockX, dockY, dockScale, dockProgress]);

  const h12 = ((t.getHours() + 11) % 12) + 1;
  const mm = t.getMinutes().toString().padStart(2, "0");
  const ampm = t.getHours() >= 12 ? "PM" : "AM";
  const minuteAngle = (t.getMinutes() / 60) * 360;

  const guru = new Date(t.getTime() + 10.5 * 3600_000);
  const gh = ((guru.getHours() + 11) % 12) + 1;
  const gmm = guru.getMinutes().toString().padStart(2, "0");
  const gAp = guru.getHours() >= 12 ? "PM" : "AM";

  const ringStroke = dark ? "rgba(110,211,255,0.55)" : "rgba(30,119,255,0.85)";
  const tickStroke = dark ? "rgba(255,255,255,0.35)" : "rgba(10,26,64,0.45)";
  const textColor = dark ? "text-white" : "text-navy-950";
  const subColor = dark ? "text-white/55" : "text-navy-950/65";

  const a = (minuteAngle * Math.PI) / 180 - Math.PI / 2;
  const sxDot = 50 + Math.cos(a) * 44;
  const syDot = 50 + Math.sin(a) * 44;

  return (
    <motion.div
      style={{ x: sx, y: sy, scale: sScale }}
      className="fixed top-24 right-10 z-30 flex flex-col items-center pointer-events-none select-none origin-center"
    >
      <div className="relative h-[100px] w-[100px]">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          <circle cx="50" cy="50" r="46" fill="none" stroke={ringStroke} strokeWidth="0.6" opacity="0.4" />
          <circle cx="50" cy="50" r="44" fill="none" stroke={ringStroke} strokeWidth="1" />
          {Array.from({ length: 12 }).map((_, i) => {
            const ta = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const x1 = 50 + Math.cos(ta) * 42;
            const y1 = 50 + Math.sin(ta) * 42;
            const x2 = 50 + Math.cos(ta) * 37;
            const y2 = 50 + Math.sin(ta) * 37;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={tickStroke} strokeWidth="1" strokeLinecap="round" />;
          })}
          <circle cx={sxDot} cy={syDot} r="5" fill={dark ? "#6ed3ff" : "#1e77ff"} opacity="0.3" />
          <circle cx={sxDot} cy={syDot} r="2" fill="#ffffff" style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.95))" }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <div className={`text-[16px] font-semibold tabular-nums ${textColor}`}>
            {h12}:{mm}
          </div>
          <div className={`mt-0.5 text-[6.5px] tracking-[0.18em] ${subColor}`}>
            {ampm} · NEW YORK
          </div>
        </div>
      </div>
      <div className={`mt-1.5 text-[9px] tracking-[0.22em] ${subColor}`}>
        GURUGRAM {gh}:{gmm} {gAp}
      </div>
    </motion.div>
  );
}
