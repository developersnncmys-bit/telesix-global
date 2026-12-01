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

/** Tilt the globe around the X axis by an arbitrary angle (radians).
 *  During the hero zoom we animate this from the default axial tilt
 *  (-23.4°) to +Gurugram's latitude (+28.46°) so Gurugram ends on the
 *  equator-facing line and sits at the globe's visual vertical center. */
const rotPitch = (v: V3, pitch: number): V3 => {
  const c = Math.cos(pitch), s = Math.sin(pitch);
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
    const unsub = subscribeLandDots(4000, (pts) => {
      setLandDots(pts.map(([lat, lon]) => latLonToV3(lat, lon)));
    });
    return unsub;
  }, []);


  /* --- Globe orientation: yaw + pitch both animate during the expansion.
   *  - yaw rotates from -0.35 to -1.344 rad (-77°) so Gurugram's longitude
   *    (77°E) comes around to face the viewer.
   *  - pitch rotates from -0.408 rad (axial tilt) to +0.497 rad (= +28.46°,
   *    Gurugram's latitude) so Gurugram's latitude ends on the viewer-
   *    facing equator. Combined, Gurugram lands at the globe's visual
   *    vertical+horizontal center. */
  const [yaw, setYaw] = useState(-0.35);
  const [pitch, setPitch] = useState(TILT);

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
  // Globe grows HUGE so the sphere edge pushes off-screen and the viewport
  // ends up inside the sphere.
  // Final 0.95 → 1.0 push is a secondary zoom INTO the dot-field end state,
  // right before the sticky pin releases — scale goes 3.2 → 4.5 once the
  // sphere body has fully dissolved.
  const globeScale = useTransform(scrollYProgress, [0, 0.43, 0.7, 0.95, 1.0], [1.15, 1.15, 2.2, 3.2, 4.5]);
  // Yaw rotation: continents visibly slide right → left inside the globe.
  const yawMotion = useTransform(scrollYProgress, [0.43, 0.9], [-0.35, -1.344]);
  useMotionValueEvent(yawMotion, "change", (v) => setYaw(v));
  // Pitch rotation: tips the globe so Gurugram's 28°N latitude ends on the
  // equator-facing line (= globe's vertical center on screen).
  const pitchMotion = useTransform(scrollYProgress, [0.43, 0.9], [TILT, (GURU.lat * Math.PI) / 180]);
  useMotionValueEvent(pitchMotion, "change", (v) => setPitch(v));
  // Globe slides LEFT late in the zoom so it ends centered in the viewport
  // (not stuck in the right column). This also lands the Telesix dot at
  // viewport center and spreads the continent dots across the full frame.
  const globeShiftX = useTransform(scrollYProgress, [0.7, 0.9], ["0vw", "-16vw"]);
  // Sphere body + atmospheric halo stay visible THROUGHOUT the expansion
  // + rotation + translation. They only dissolve AFTER Gurugram has
  // arrived at viewport center — revealing the continent-dot backdrop
  // + the Telesix dot at center. Matches the reference frames 7-8.
  const sphereOpacity = useTransform(scrollYProgress, [0.88, 0.98], [1, 0]);
  const haloOpacity = useTransform(scrollYProgress, [0.88, 0.98], [1, 0]);
  // Continent dots stay FULLY VISIBLE through the hero — they're part of
  // the end state along with the Telesix dot.
  const landOpacity = useTransform(scrollYProgress, [0, 1], [1, 1]);
  // Floating city pills vanish AS SOON AS the expansion starts.
  const cityUIOpacity = useTransform(scrollYProgress, [0.43, 0.5], [1, 0]);
  // TELESIX pill vanishes AS SOON AS the expansion starts — only the
  // cyan dot remains attached to Gurugram through the zoom.
  const telesixPillOpacity = useTransform(scrollYProgress, [0.43, 0.5], [1, 0]);
  // Telesix dot stays visible throughout — pitch + yaw rotations bring
  // Gurugram to the globe's visual center so the dot ends there naturally.
  const telesixDotOpacity = useTransform(scrollYProgress, [0, 1], [1, 1]);
  // Once the globe starts zooming, freeze the dot's pulse / ping animations
  // so it reads as a single steady blue dot during expansion.
  const [zooming, setZooming] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = p > 0.43;
    setZooming((cur) => (cur !== next ? next : cur));
  });
  // Latitude arcs + traveling comets vanish AS SOON AS the expansion starts.
  const arcsOpacity = useTransform(scrollYProgress, [0.43, 0.5], [1, 0]);
  // Pitch + yaw bias applied to land dots + the Gurugram marker, seating
  // continents lower-left in the unexpanded state. Held flat through the
  // pre-expansion range (0 → 0.43) so the expansion STARTS from the biased
  // state (no snap-back), then smoothly fades to 0 across the expansion
  // (0.43 → 0.95). This way Gurugram still lands at the viewport center
  // at the end instead of dragging the Telesix dot way off-screen.
  const [landPitchBias, setLandPitchBias] = useState(0.3);
  const [landYawBias, setLandYawBias] = useState(-0.15);
  const landPitchBiasMotion = useTransform(scrollYProgress, [0, 0.43, 0.6], [0.3, 0.3, 0]);
  const landYawBiasMotion = useTransform(scrollYProgress, [0, 0.43, 0.6], [-0.15, -0.15, 0]);
  useMotionValueEvent(landPitchBiasMotion, "change", (v) => setLandPitchBias(v));
  useMotionValueEvent(landYawBiasMotion, "change", (v) => setLandYawBias(v));
  // Unexpanded-only radius boost for continent dots — held 1.5× until the
  // expansion begins, then eases to 1.0 so the expanded dot-field size is
  // unchanged.
  const [landRadScale, setLandRadScale] = useState(1.5);
  const landRadScaleMotion = useTransform(scrollYProgress, [0, 0.43, 0.6], [1.5, 1.5, 1]);
  useMotionValueEvent(landRadScaleMotion, "change", (v) => setLandRadScale(v));

  /* --- Project cities once per frame --- */
  const projected = useMemo(() => {
    return CITIES.map((c) => {
      const v = rotPitch(rotYaw(latLonToV3(c.lat, c.lon), yaw), pitch);
      const p = project(v);
      return { ...c, ...p, visible: v.z > -0.05 };
    });
  }, [yaw, pitch]);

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
    // Same pitch + yaw bias as landDots, so the Telesix dot stays glued to
    // its continent context (shifted down-left in the unexpanded state and
    // through the entire expansion).
    const v = rotPitch(
      rotYaw(latLonToV3(GURU.lat, GURU.lon), yaw + landYawBias),
      pitch + landPitchBias,
    );
    const p = project(v);
    return { ...p, visible: v.z > -0.1 };
  }, [yaw, pitch, landYawBias, landPitchBias]);

  /* Latitude band arcs — concentrated near the TOP of the sphere where the
     reference frames show the fire-dot comet trails. */
  const latBands = [70, 60, 50, 42, 34, 26, 18];

  return (
    <motion.div
      style={{
        scale: globeScale,
        x: globeShiftX,
        transformOrigin: "50% 50%",
      }}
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
        {/* Thin cyan border at the sphere's limb — fades with the sphere. */}
        <motion.circle
          cx={CX}
          cy={CY}
          r={R}
          fill="none"
          stroke="#6ed3ff"
          strokeWidth={0.6}
          strokeOpacity={0.53}
          style={{ opacity: sphereOpacity }}
        />

        {/* Continent dots — all subtle at ~20% opacity, every 30th at ~60%
            to give a sparse highlight sparkle across the map. */}
        <motion.g style={{ opacity: landOpacity }}>
        {landDots.map((v, i) => {
          const r = rotPitch(rotYaw(v, yaw + landYawBias), pitch + landPitchBias);
          if (r.z < -0.05) return null;
          const { px, py } = project(r);
          const front = Math.max(0, r.z);
          const bright = i % 30 === 0;
          // Bolder weight — higher opacity on both bright + dim dots so the
          // continents read stronger on the unexpanded globe.
          const op = bright ? 1.0 * (0.6 + front * 0.4) : 0.36 * (0.6 + front * 0.4);
          const rad = (bright ? 0.55 + front * 0.25 : 0.4 + front * 0.2) * landRadScale;
          return (
            <rect
              key={i}
              x={px - rad}
              y={py - rad}
              width={rad * 2}
              height={rad * 2}
              fill="#aed7ff"
              opacity={op}
            />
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
              const v = rotPitch(rotYaw(latLonToV3(latDeg, lon), yaw), pitch);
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
              let cx = a.px + (b.px - a.px) * frac;
              let cy = a.py + (b.py - a.py) * frac;
              // In the last 30% of each comet's loop, blend its position
              // toward Gurugram so ALL comets visually converge on the
              // Telesix dot before resetting.
              if (t > 0.7 && guru.visible) {
                const pull = (t - 0.7) / 0.3;
                cx = cx * (1 - pull) + guru.px * pull;
                cy = cy * (1 - pull) + guru.py * pull;
              }
              // Build a trail of segments BEHIND the comet with fading opacity.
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

        {/* NOTE: the former SVG focal-cyan-dot (two circles with cometGlow
            filter) has been removed. The HTML <motion.div> Telesix dot
            below is now the single blue dot — plain, no glow. */}
      </svg>

      {/* TELESIX · GURUGRAM marker — a separate pulsing cyan dot sits
          anchored at Gurugram, and the pill floats just to its right. The
          whole marker hides when Gurugram rotates to the back of the globe
          and fades as the globe dissolves. */}
      {guru.visible && (
        <>
          {/* Cyan dot planted on Gurugram. Pulses + rings while the globe
              is idle, but freezes into a steady blue dot once the zoom
              begins — so during expansion the user sees ONE calm dot that
              the globe zooms into. */}
          <motion.div
            style={{
              opacity: telesixDotOpacity,
              left: `${(guru.px / 460) * 100}%`,
              top: `${(guru.py / 460) * 100}%`,
            }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          >
            <span className="relative inline-flex h-2 w-2 items-center justify-center">
              {!zooming && (
                <>
                  <span className="absolute inline-flex h-full w-full rounded-full bg-brand-blue opacity-70 animate-ping-dot" />
                  <span
                    className="absolute inline-flex h-full w-full rounded-full bg-brand-blue opacity-70 animate-ping-dot"
                    style={{ animationDelay: "0.9s" }}
                  />
                </>
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full bg-brand-blue shadow-[0_0_6px_rgba(30,119,255,0.75)] ${
                  zooming ? "" : "animate-pulse-dot"
                }`}
              />
            </span>
          </motion.div>
          {/* Pill, floating just to the right of the dot — fades with the sphere. */}
          <motion.div
            style={{
              opacity: telesixPillOpacity,
              left: `${((guru.px + 10) / 460) * 100}%`,
              top: `${((guru.py - 8) / 460) * 100}%`,
            }}
            className="pointer-events-none absolute inline-flex items-center rounded-full bg-brand-blue text-white text-[11px] tracking-wide px-2.5 py-1 shadow-[0_0_22px_rgba(30,119,255,0.6)] whitespace-nowrap"
          >
            TELESIX · GURUGRAM
          </motion.div>
        </>
      )}

      {/* Floating city labels — fade with the globe */}
      <motion.div style={{ opacity: cityUIOpacity }} className="absolute inset-0 pointer-events-none">
      <AnimatePresence>
        {activeLabels.map((c) => {
          // Cities on the right half of the globe get LEFT-flipped labels,
          // otherwise a long pill like "New chat · Singapore" would extend
          // past the sphere edge. `translate-x` flips the pill to the
          // city's left.
          const flipLeft = c.px > CX;
          return (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className={`pointer-events-none absolute rounded-full bg-white/[0.08] backdrop-blur-sm border border-white/15 text-white/85 text-[9.5px] tracking-wide px-2 py-0.5 whitespace-nowrap ${
                flipLeft ? "-translate-x-full" : ""
              }`}
              style={{
                left: `${((c.px + (flipLeft ? -8 : 8)) / 460) * 100}%`,
                top: `${((c.labelY) / 460) * 100}%`,
              }}
            >
              {c.label}
            </motion.div>
          );
        })}
      </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
