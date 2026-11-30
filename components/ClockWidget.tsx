"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useSimTime } from "./SimTimeContext";

const SMALL = 100;
const BIG = 220;

export default function ClockWidget() {
  const t = useSimTime();
  const [dark, setDark] = useState(true);

  const dockX = useMotionValue(0);
  const dockY = useMotionValue(0);
  const dockScale = useMotionValue(1);

  // Spring on all transforms so the clock cleanly animates between
  // docked and un-docked states (center ↔ top-right corner) when the
  // target value switches at pin release.
  const sx = useSpring(dockX, { stiffness: 320, damping: 36, mass: 0.35 });
  const sy = useSpring(dockY, { stiffness: 320, damping: 36, mass: 0.35 });
  const sScale = useSpring(dockScale, { stiffness: 320, damping: 36, mass: 0.35 });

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
      } else if (rect.bottom >= vh * 0.8) {
        // Pin phase + content-clearing phase: clock stays docked at center.
        // (rect.bottom goes from vh at pin release down to 0.8vh while the
        // content slides up and fades out — 20vh of scroll.)
        xOffset = dockCenterX - widgetCenterX;
        yOffset = dockCenterY - widgetCenterY;
        scale = BIG / SMALL;
      } else if (rect.bottom >= 0) {
        // Un-dock: clock glides from center → top-right AND shrinks to small,
        // across 80vh of scroll. Sim time ticks 8:11 → 8:37 PM during this.
        const t = (vh * 0.8 - rect.bottom) / (vh * 0.8);
        xOffset = (dockCenterX - widgetCenterX) * (1 - t);
        yOffset = (dockCenterY - widgetCenterY) * (1 - t);
        scale = BIG / SMALL - (BIG / SMALL - 1) * t;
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
      style={{
        x: sx,
        y: sy,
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
