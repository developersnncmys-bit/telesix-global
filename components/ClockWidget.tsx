"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useSimTime } from "./SimTimeContext";

const SMALL = 100;
const BIG = 220;

export default function ClockWidget() {
  const simT = useSimTime();
  // Smoothed display time: eases toward the scroll-driven sim time each
  // frame ONLY while the Hero section is in the viewport. Hero's time range
  // (9:00 → 11:00 PM over 320vh) means a single wheel-tick can jump several
  // minutes — easing makes it tick smoothly. In every other section the
  // display snaps to the sim time instantly so position-driven animations
  // (e.g. FinalCTA's un-dock that lands exactly at 8:37) stay in sync.
  const simRef = useRef(simT);
  simRef.current = simT;
  const [t, setT] = useState(simT);
  useEffect(() => {
    let raf = 0;
    let current = simRef.current.getTime();
    let inHero = true;
    const checkHero = () => {
      const hero = document.getElementById("top");
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      inHero = rect.bottom > 0 && rect.top < window.innerHeight;
    };
    checkHero();
    const tick = () => {
      const target = simRef.current.getTime();
      if (inHero) {
        const diff = target - current;
        // Ease ~15% per frame — ~300ms to catch up from a multi-minute jump.
        current = Math.abs(diff) < 50 ? target : current + diff * 0.15;
      } else {
        current = target;
      }
      setT(new Date(current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("scroll", checkHero, { passive: true });
    window.addEventListener("resize", checkHero);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", checkHero);
      window.removeEventListener("resize", checkHero);
    };
  }, []);
  const [dark, setDark] = useState(true);

  const dockX = useMotionValue(0);
  const dockY = useMotionValue(0);
  const dockScale = useMotionValue(1);

  // Only scale is spring-smoothed. x/y track scroll DIRECTLY — a spring
  // on position causes visible lag when the user scrolls past the section
  // fast: the clock trails behind and settles at a wrong spot.
  const sScale = useSpring(dockScale, { stiffness: 400, damping: 40, mass: 0.3 });

  useEffect(() => {
    let raf = 0;

    const compute = () => {
      raf = 0;

      // Theme (dark/light)
      const light = document.getElementById("light-zone");
      const dark2 = document.getElementById("dark-again");
      if (light) {
        const vh = window.innerHeight;
        const lightTop = light.getBoundingClientRect().top;
        let isLight = lightTop < -vh * 1.3;
        if (dark2 && isLight) {
          const darkTop = dark2.getBoundingClientRect().top;
          if (darkTop < vh * 0.5) isLight = false;
        }
        setDark(!isLight);
      }

      // Dock progress — computed from the FinalCTA section's position only.
      // No chasing the moving slot: target stays at a FIXED viewport slot.
      const section = document.getElementById("enquiry");
      if (!section) {
        dockX.set(0);
        dockY.set(0);
        dockScale.set(1);
        return;
      }
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const rect = section.getBoundingClientRect();

      // Natural widget center (fixed top-24 right-10, small)
      const widgetCenterX = vw - 40 - SMALL / 2;
      const widgetCenterY = 96 + SMALL / 2;
      // Full docked center position (big, centered horizontally)
      const dockCenterX = vw / 2;
      const dockCenterY = vh * 0.18 + BIG / 2 + 8;

      let xOffset: number;
      let yOffset: number;
      let scale: number;

      if (rect.top >= vh * 0.6) {
        // Before entry: clock parked at natural top-right corner
        xOffset = 0; yOffset = 0; scale = 1;
      } else if (rect.top >= 0) {
        // Fly-in: interpolate from natural → docked center
        const t = (vh * 0.6 - rect.top) / (vh * 0.6);
        xOffset = (dockCenterX - widgetCenterX) * t;
        yOffset = (dockCenterY - widgetCenterY) * t;
        scale = 1 + (BIG / SMALL - 1) * t;
      } else if (rect.bottom >= vh * 0.9) {
        // Pin + content-clearing phase (10vh of scroll): clock stays docked
        // at center while the text fades out.
        xOffset = dockCenterX - widgetCenterX;
        yOffset = dockCenterY - widgetCenterY;
        scale = BIG / SMALL;
      } else if (rect.bottom >= vh * 0.8) {
        // Rise + shrink phase (10vh of scroll). Still at center X. The clock
        // scales BIG → 1 AND rises from dockCenterY → widgetCenterY, so ALL
        // the vertical motion is done here BEFORE the horizontal slide.
        const tr = (vh * 0.9 - rect.bottom) / (vh * 0.1);
        xOffset = dockCenterX - widgetCenterX;
        yOffset = (dockCenterY - widgetCenterY) * (1 - tr);
        scale = BIG / SMALL - (BIG / SMALL - 1) * tr;
      } else if (rect.bottom >= vh * 0.6) {
        // Horizontal slide (20vh of scroll). Clock at natural size, moves
        // STRICTLY right from dockCenterX → widgetCenterX. yOffset is pinned
        // to 0. Ends at rect.bottom = 0.6vh — the SAME scroll point where
        // the 44:11→44:37 time marker reaches its end, so the clock lands
        // at top-right exactly when the time hits 8:37.
        const t = (vh * 0.8 - rect.bottom) / (vh * 0.2);
        xOffset = (dockCenterX - widgetCenterX) * (1 - t);
        yOffset = 0;
        scale = 1;
      } else if (rect.bottom >= 0) {
        // Clamp zone: clock sits at natural top-right for the remaining
        // scroll before the footer appears.
        xOffset = 0; yOffset = 0; scale = 1;
      } else {
        // Past FinalCTA: clock fully settled at natural top-right
        xOffset = 0; yOffset = 0; scale = 1;
      }

      dockX.set(xOffset);
      dockY.set(yOffset);
      dockScale.set(scale);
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
  }, [dockX, dockY, dockScale]);

  const h12 = ((t.getHours() + 11) % 12) + 1;
  const mm = t.getMinutes().toString().padStart(2, "0");
  const ampm = t.getHours() >= 12 ? "PM" : "AM";
  // Hour-hand angle (like a real analog clock): the hour position with the
  // minute's fractional contribution — e.g. at 7:30 the dot sits half-way
  // between the 7 and 8 marks on the dial.
  const hourFraction = (t.getHours() % 12) + t.getMinutes() / 60;
  const minuteAngle = (hourFraction / 12) * 360;

  const guru = new Date(t.getTime() + 10.5 * 3600_000);
  const gh = ((guru.getHours() + 11) % 12) + 1;
  const gmm = guru.getMinutes().toString().padStart(2, "0");
  const gAp = guru.getHours() >= 12 ? "PM" : "AM";

  const ringStroke = dark ? "rgba(110,211,255,0.55)" : "rgba(30,119,255,0.85)";
  const tickStroke = dark ? "rgba(255,255,255,0.35)" : "rgba(10,26,64,0.45)";
  const textColor = dark ? "text-white" : "text-navy-950";
  const subColor = dark ? "text-white/55" : "text-navy-950/65";

  // Position the sweep dot right on the main dial ring (r = 42) so it reads
  // as "the current-minute indicator sitting on the clock face".
  const a = (minuteAngle * Math.PI) / 180 - Math.PI / 2;
  const sxDot = 50 + Math.cos(a) * 42;
  const syDot = 50 + Math.sin(a) * 42;

  return (
    <motion.div
      style={{
        x: dockX,
        y: dockY,
        scale: sScale,
        transformOrigin: "50% 50px",
      }}
      className="fixed top-24 right-10 z-30 flex flex-col items-center pointer-events-none select-none"
    >
      <div className="relative h-[100px] w-[100px]">
        <svg viewBox="0 0 100 100" className="h-full w-full">
          {/* Decorative outer concentric rings — faint */}
          <circle cx="50" cy="50" r="48" fill="none" stroke={ringStroke} strokeWidth="0.4" opacity="0.25" />
          <circle cx="50" cy="50" r="46" fill="none" stroke={ringStroke} strokeWidth="0.5" opacity="0.4" />
          {/* Main dial ring */}
          <circle cx="50" cy="50" r="42" fill="none" stroke={ringStroke} strokeWidth="1" />
          {/* 12 hour tick marks — cardinals (12/3/6/9) are longer & bolder,
              other hours are short & subtle. */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ta = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const isCardinal = i % 3 === 0; // 0 = 12, 3 = 3 o'clock, 6 = 6, 9 = 9
            const innerR = isCardinal ? 32 : 37;
            const strokeW = isCardinal ? 1.6 : 0.9;
            const op = isCardinal ? 1 : 0.9;
            const x1 = 50 + Math.cos(ta) * 40;
            const y1 = 50 + Math.sin(ta) * 40;
            const x2 = 50 + Math.cos(ta) * innerR;
            const y2 = 50 + Math.sin(ta) * innerR;
            return (
              <line
                key={`h${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={tickStroke}
                strokeWidth={strokeW}
                strokeLinecap="round"
                opacity={op}
              />
            );
          })}
          {/* Sweep dot */}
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
      <div className={`mt-1.5 text-[7px] tracking-[0.22em] ${subColor}`}>
        GURUGRAM {gh}:{gmm} {gAp}
      </div>
    </motion.div>
  );
}
