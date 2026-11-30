"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { subscribeLandDots } from "@/lib/world-dots";

/* ============================================================
   3D sphere geometry
   ============================================================ */
const CX = 230;
const CY = 230;
const R = 190;
const TILT = (-23.4 * Math.PI) / 180; // real Earth axial tilt

type V3 = { x: number; y: number; z: number };

/** Convert (lat°, lon°) to a unit vector on the sphere.
 *  (x, y, z):  x=0,y=0,z=+1 faces the viewer; y=+1 is north pole. */
const latLonToV3 = (lat: number, lon: number): V3 => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return {
    x: Math.cos(la) * Math.sin(lo),
    y: Math.sin(la),
    z: Math.cos(la) * Math.cos(lo),
  };
};

/** Rotate around the Y axis (east/west spin). */
const rotYaw = (v: V3, a: number): V3 => {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
};

/** Tilt the globe (axial tilt). */
const rotTilt = (v: V3): V3 => {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
};

/** Project a 3D point on the unit sphere to 2D screen coords. */
const project = (v: V3) => ({ px: CX + v.x * R, py: CY - v.y * R, depth: v.z });

/* ============================================================
   Cities — real geographic coordinates
   ============================================================ */
const CITIES = [
  { name: "newyork",     lat: 40.71,  lon: -74.01, label: "New chat · New York" },
  { name: "toronto",     lat: 43.65,  lon: -79.38, label: "Incoming call · Toronto" },
  { name: "london",      lat: 51.51,  lon:  -0.13, label: "New chat · London" },
  { name: "paris",       lat: 48.86,  lon:   2.35, label: "Incoming call · Paris" },
  { name: "dubai",       lat: 25.20,  lon:  55.27, label: "New chat · Dubai" },
  { name: "johannesburg",lat: -26.20, lon:  28.05, label: "Email · Johannesburg" },
  { name: "singapore",   lat:  1.35,  lon: 103.82, label: "New chat · Singapore" },
  { name: "tokyo",       lat: 35.68,  lon: 139.69, label: "Incoming call · Tokyo" },
  { name: "sydney",      lat: -33.87, lon: 151.21, label: "Email · Sydney" },
];
const GURU = { lat: 28.46, lon: 77.03 }; // Gurugram, Haryana

/* ============================================================
   Component
   ============================================================ */
export default function DottedGlobe({
  scrollRef,
  scrollYProgress: externalScrollYProgress,
}: {
  scrollRef?: React.RefObject<HTMLElement | null>;
  /** Preferred: pass the parent's scrollYProgress MotionValue directly so we
   *  don't re-run `useScroll` here. External `useScroll({ target: ref })`
   *  is prone to a ref-race on Vercel's production build — if `ref.current`
   *  is null when useScroll initializes it silently falls back to window
   *  scroll, so the globe never receives real section progress. */
  scrollYProgress?: MotionValue<number>;
}) {
  /* --- Fibonacci-sampled land dots ---
       Subscribes to a module-level cache that is pre-fetched as soon as the
       `lib/world-dots` module is imported, so by the time this component
       mounts the dots are usually already in the cache (instant). */
  const [landDots, setLandDots] = useState<V3[]>([]);
  useEffect(() => {
    const unsub = subscribeLandDots(6500, (pts) => {
      setLandDots(pts.map(([lat, lon]) => latLonToV3(lat, lon)));
    });
    return unsub;
  }, []);

  /* --- Smooth rotation. Initial yaw positions Asia/India/Europe/Africa
         toward the viewer. Freezes once hero expansion scroll begins. --- */
  const [yaw, setYaw] = useState(-0.35); // ~-20° rotates Asia slightly toward left-of-center
  const [rotateFrozen, setRotateFrozen] = useState(false);
  // Throttled rotation — ~30fps so React doesn't re-render 60×/s with 2000 SVG dots.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      if (dt >= 33 && !rotateFrozen) {
        setYaw((y) => y + 0.0014 * (dt / 33));
        last = now;
      } else if (rotateFrozen) {
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rotateFrozen]);

  /* --- Comet progress for the flowing latitude arcs — also throttled --- */
  const [cometT, setCometT] = useState(0);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      if (dt >= 33) {
        setCometT((v) => (v + dt / 1000 / 8) % 1);
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* --- Active city pair for pills --- */
  const [active, setActive] = useState<number[]>([0, 4]);
  useEffect(() => {
    const id = setInterval(() => {
      setActive((p) => {
        const next = (p[1] + 1) % CITIES.length;
        return [p[1], next === p[1] ? (next + 1) % CITIES.length : next];
      });
    }, 1600);
    return () => clearInterval(id);
  }, []);

  /* --- Scroll-driven expansion ---
   *  Prefer the externally-provided MotionValue (owned by <Hero/>). The
   *  legacy `useScroll({ target: scrollRef })` path is kept only as a
   *  fallback for callers that still pass a ref. */
  const fallbackScroll = useScroll({
    target: scrollRef,
    offset: ["start start", "end end"],
  }).scrollYProgress;
  const scrollYProgress = externalScrollYProgress ?? fallbackScroll;
  const globeScale = useTransform(scrollYProgress, [0, 0.43, 0.7, 0.95], [1, 1, 1.9, 4.5]);
  const sphereOpacity = useTransform(scrollYProgress, [0.43, 0.65, 0.78], [1, 1, 0]);
  const haloOpacity = useTransform(scrollYProgress, [0.43, 0.65, 0.78], [1, 1, 0]);
  // Globe's 3D continent dots fade out during expansion — the flat
  // world-map dots in the hero background take over as the "world map".
  const landOpacity = useTransform(scrollYProgress, [0.5, 0.75], [1, 0]);
  const cityUIOpacity = useTransform(scrollYProgress, [0.5, 0.75], [1, 0]);
  const arcsOpacity = useTransform(scrollYProgress, [0.43, 0.6, 0.72], [1, 1, 0]);
  const focalCore = useTransform(scrollYProgress, [0.78, 0.88, 0.97, 1], [0, 1, 1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const freeze = p > 0.43;
    setRotateFrozen((cur) => (cur !== freeze ? freeze : cur));
  });

  /* --- Project cities once per frame --- */
  const projected = useMemo(() => {
    return CITIES.map((c) => {
      const v = rotTilt(rotYaw(latLonToV3(c.lat, c.lon), yaw));
      const p = project(v);
      return { ...c, ...p, visible: v.z > -0.05 };
    });
  }, [yaw]);

  /* --- Label de-overlap: if two active labels project close in screen
         space, nudge the second one down. --- */
  const activeLabels = useMemo(() => {
    const items = active
      .map((idx) => projected[idx])
      .filter((p) => p.visible)
      .map((p) => ({ ...p, labelY: p.py - 26 }));
    // sort by y so nudging is deterministic
    items.sort((a, b) => a.py - b.py);
    for (let i = 1; i < items.length; i++) {
      const prev = items[i - 1];
      const cur = items[i];
      const dx = Math.abs(cur.px - prev.px);
      const dy = Math.abs(cur.labelY - prev.labelY);
      if (dx < 120 && dy < 26) cur.labelY = prev.labelY + 28;
    }
    return items;
  }, [active, projected]);

  const guru = useMemo(() => {
    const v = rotTilt(rotYaw(latLonToV3(GURU.lat, GURU.lon), yaw));
    const p = project(v);
    return { ...p, visible: v.z > -0.1 };
  }, [yaw]);

  /* Latitude band arcs — concentrated near the TOP of the sphere where the
     reference frames show the fire-dot comet trails. */
  const latBands = [70, 60, 50, 42, 34, 26, 18];

  return (
    <motion.div
      style={{ scale: globeScale }}
      className="relative aspect-square w-full max-w-[640px]"
    >
      {/* Atmospheric glow halo — brighter and wider so it stays visible
          through the expansion phase (globe scales up ~5× and the halo
          scales with it, which would otherwise dilute the glow). */}
      <motion.div
        style={{ opacity: haloOpacity }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute inset-[-45%] rounded-full bg-[radial-gradient(circle_at_50%_50%,rgba(70,160,255,0.6)_0%,rgba(40,110,230,0.28)_28%,rgba(20,60,160,0.1)_55%,rgba(10,26,64,0)_72%)] blur-3xl" />
        <div className="absolute inset-[-18%] rounded-full bg-[radial-gradient(circle_at_42%_38%,rgba(140,210,255,0.38)_0%,rgba(60,140,255,0.14)_35%,rgba(10,26,64,0)_60%)] blur-2xl" />
      </motion.div>

      <svg viewBox="0 0 460 460" className="relative h-full w-full">
        <defs>
          {/* Sphere body: realistic spherical shading, light from upper-left */}
          <radialGradient id="sphereBody" cx="38%" cy="32%" r="78%">
            <stop offset="0%"  stopColor="#1a2e5a" />
            <stop offset="25%" stopColor="#0f1f44" />
            <stop offset="65%" stopColor="#060f2a" />
            <stop offset="100%" stopColor="#02081a" />
          </radialGradient>
          {/* Thin cyan rim light at the limb for atmosphere */}
          <radialGradient id="rimLight" cx="50%" cy="50%" r="50%">
            <stop offset="93%" stopColor="rgba(110,200,255,0)" />
            <stop offset="98%" stopColor="rgba(140,210,255,0.28)" />
            <stop offset="100%" stopColor="rgba(110,200,255,0)" />
          </radialGradient>
          <filter id="dotGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="cometGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Sphere body (no rim glow border) */}
        <motion.circle cx={CX} cy={CY} r={R} fill="url(#sphereBody)" style={{ opacity: sphereOpacity }} />

        {/* Continent dots — all subtle at ~20% opacity, every 30th at ~60%
            to give a sparse highlight sparkle across the map. Fade out as
            the globe dissolves into the viewport star field. */}
        <motion.g style={{ opacity: landOpacity }}>
        {landDots.map((v, i) => {
          const r = rotTilt(rotYaw(v, yaw));
          if (r.z < -0.05) return null;
          const { px, py } = project(r);
          const front = Math.max(0, r.z);
          const bright = i % 30 === 0;
          const op = bright ? 0.6 * (0.6 + front * 0.4) : 0.2 * (0.6 + front * 0.4);
          const rad = bright ? 0.9 + front * 0.4 : 0.7 + front * 0.3;
          return (
            <circle key={i} cx={px} cy={py} r={rad} fill="#aed7ff" opacity={op} />
          );
        })}
        </motion.g>

        {/* Latitude arcs at the TOP of the globe with fire-dot comets
            traveling along each — matches the reference frames. */}
        <motion.g style={{ opacity: cityUIOpacity }}>
          {latBands.map((latDeg, idx) => {
            const steps = 110;
            const pts: { px: number; py: number; vis: boolean }[] = [];
            for (let i = 0; i <= steps; i++) {
              const lon = -180 + (i / steps) * 360;
              const v = rotTilt(rotYaw(latLonToV3(latDeg, lon), yaw));
              pts.push({ ...project(v), vis: v.z > -0.05 });
            }
            let d = "";
            let started = false;
            for (const p of pts) {
              if (!p.vis) { started = false; continue; }
              d += (started ? " L" : "M") + p.px.toFixed(1) + "," + p.py.toFixed(1);
              started = true;
            }
            // Comet position along this band, staggered per band.
            const t = (cometT + idx * 0.17) % 1;
            const iF = t * steps;
            const iI = Math.min(Math.floor(iF), pts.length - 1);
            const frac = iF - iI;
            const a = pts[iI];
            const b = pts[(iI + 1) % pts.length];
            let comet: React.ReactNode = null;
            if (a && b && a.vis && b.vis) {
              const cx = a.px + (b.px - a.px) * frac;
              const cy = a.py + (b.py - a.py) * frac;
              // Build a trail of segments BEHIND the comet with fading opacity
              // so the motion reads clearly even when yaw is paused.
              const trailLen = 8;
              const segments: React.ReactNode[] = [];
              for (let s = 0; s < trailLen; s++) {
                const idxA = iI - s;
                const idxB = iI - s - 1;
                if (idxB < 0) break;
                const pA = pts[idxA];
                const pB = pts[idxB];
                if (!pA || !pB || !pA.vis || !pB.vis) continue;
                const fade = 1 - s / trailLen;
                segments.push(
                  <line
                    key={s}
                    x1={pA.px}
                    y1={pA.py}
                    x2={pB.px}
                    y2={pB.py}
                    stroke="#ffffff"
                    strokeWidth={1.4 * fade + 0.3}
                    strokeLinecap="round"
                    opacity={0.95 * fade}
                  />
                );
              }
              comet = (
                <g>
                  {segments}
                  <g filter="url(#cometGlow)">
                    <circle cx={cx} cy={cy} r="7" fill="#9ecfff" opacity="0.55" />
                    <circle cx={cx} cy={cy} r="3" fill="#ffffff" />
                  </g>
                </g>
              );
            }
            // Only top-of-globe bands render their faint base arc.
            const emphasis = Math.max(0, Math.min(1, (latDeg - 18) / 60));
            const arcOp = 0.08 + emphasis * 0.22;
            return (
              <g key={latDeg}>
                <path d={d} fill="none" stroke="#9ecfff" strokeWidth="0.6" opacity={arcOp} />
                {comet}
              </g>
            );
          })}
        </motion.g>

        {/* Active city markers — glowing blue, fade with sphere */}
        <motion.g style={{ opacity: cityUIOpacity }}>
          {activeLabels.map((c) => (
            <g key={c.name} filter="url(#dotGlow)">
              <circle cx={c.px} cy={c.py} r="5" fill="#6ed3ff" opacity="0.35" />
              <circle cx={c.px} cy={c.py} r="2.4" fill="#ffffff" />
            </g>
          ))}
        </motion.g>

        {/* Focal cyan dot — one continent dot at Gurugram lights up as a
            glowing blue dot once the globe has fully expanded. */}
        {guru.visible && (
          <>
            <motion.circle
              cx={guru.px}
              cy={guru.py}
              r="8"
              fill="#6ed3ff"
              filter="url(#cometGlow)"
              style={{ opacity: focalCore }}
              opacity={0.25}
            />
            <motion.circle
              cx={guru.px}
              cy={guru.py}
              r="3"
              fill="#9ee8ff"
              filter="url(#cometGlow)"
              style={{ opacity: focalCore }}
            />
          </>
        )}
      </svg>

      {/* TELESIX · GURUGRAM pill — anchored to Gurugram so its leading edge
          overlaps into the globe, hides when it rotates to the back, and
          fades out as the globe dissolves. */}
      {guru.visible && (
        <motion.div
          style={{
            opacity: cityUIOpacity,
            left: `${((guru.px - 14) / 460) * 100}%`,
            top: `${((guru.py - 8) / 460) * 100}%`,
          }}
          className="pointer-events-none absolute inline-flex items-center gap-2 rounded-full bg-brand-blue text-white text-[11px] tracking-wide px-2.5 py-1 shadow-[0_0_22px_rgba(30,119,255,0.6)] whitespace-nowrap"
        >
          <span className="relative inline-flex h-1.5 w-1.5 items-center justify-center">
            <span className="absolute inline-flex h-full w-full rounded-full bg-brand-cyan opacity-70 animate-ping-dot" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-cyan animate-pulse-dot" />
          </span>
          TELESIX · GURUGRAM
        </motion.div>
      )}

      {/* Floating city labels — fade with the globe */}
      <motion.div style={{ opacity: cityUIOpacity }} className="absolute inset-0 pointer-events-none">
      <AnimatePresence>
        {activeLabels.map((c) => (
          <motion.div
            key={c.name}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="pointer-events-none absolute rounded-full bg-white/[0.08] backdrop-blur-sm border border-white/15 text-white/85 text-[9.5px] tracking-wide px-2 py-0.5 whitespace-nowrap"
            style={{
              left: `${((c.px + 8) / 460) * 100}%`,
              top: `${((c.labelY) / 460) * 100}%`,
            }}
          >
            {c.label}
          </motion.div>
        ))}
      </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
