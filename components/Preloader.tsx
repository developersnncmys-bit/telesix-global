"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/* Telesix brand-exact preloader.
 *
 * Icon construction follows the brand guide (Edition 01, Dec 2026, p.14–15):
 *   Node width          1u     — base unit of the whole mark
 *   Node length         1.75u  — capsule with fully rounded ends (r = 0.5u)
 *   Core diameter       1.05u  — 5% larger than a node for optical balance
 *   Core-to-node gap    0.5u   — equal breathing space around the core
 *   Node centre radius  1.9u   — all six nodes sit on one circle
 *   Rotation            60°    — six nodes at equal angles, first node upright
 *   Overall icon        5.55u  — width and height of the full mark
 *
 * Capability colours (brand p.27). First node upright (top) = Sapphire /
 * Contact Centre & CX; subsequent nodes go clockwise through the six
 * capabilities. Centre core = Royal Gold ("human expertise at the centre").
 *
 * Animation: the comet-opacity pulse rotates a bright head around the six
 * petals; the core breathes gently at a slower cadence so it never competes
 * with the comet. Dismisses on window `load` AND after a minimum visible
 * time so at least one full rotation always plays. */

const U = 32;                             // base unit, pixels — scales the whole mark
const NODE_W      = 1    * U;             // 32
const NODE_L      = 1.75 * U;             // 56
const NODE_R      = NODE_W / 2;           // 16 — fully rounded capsule ends
const CORE_D      = 1.05 * U;             // 33.6
const NODE_RADIUS = 1.9  * U;             // 60.8 — centre-to-centre distance
const ICON_SIZE   = 5.55 * U;             // 177.6

const DURATION_S      = 1.1;
const MIN_VISIBLE_MS  = 400;
const FADE_MS         = 200;

// Six nodes, upright-first, clockwise. Order matches brand p.12 numbering.
const NODES = [
  { angle:   0, color: "#3D50D0" }, // 01 Sapphire — Contact Centre & CX
  { angle:  60, color: "#6541BB" }, // 02 Amethyst — Artificial Intelligence
  { angle: 120, color: "#9C2A4C" }, // 03 Ruby     — Transaction Processing
  { angle: 180, color: "#C8A855" }, // 04 Gold     — Digital Transformation
  { angle: 240, color: "#488865" }, // 05 Emerald  — Trust, Safety & Compliance
  { angle: 300, color: "#437A8F" }, // 06 Teal     — Analytics & Intelligence
];

const CORE_COLOR = "#C8A855"; // Royal Gold

export default function Preloader() {
  const [mounted, setMounted] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const mountedAt = performance.now();
    // Hard cap in case the globe never signals ready (slow device, WebGL
    // disabled, etc.) — preloader still dismisses eventually.
    const MAX_WAIT_MS = 4000;

    let beginDismissCalled = false;
    const beginDismiss = () => {
      if (beginDismissCalled) return;
      beginDismissCalled = true;

      const waited = performance.now() - mountedAt;
      const remaining = Math.max(0, MIN_VISIBLE_MS - waited);
      window.setTimeout(() => {
        setFading(true);
        document.body.style.overflow = "";
        (window as unknown as { __preloaderDone?: boolean }).__preloaderDone = true;
        window.dispatchEvent(new CustomEvent("telesix:preloader-done"));
        window.setTimeout(() => setMounted(false), FADE_MS);
      }, remaining);
    };

    // Dismiss only once BOTH window `load` has fired AND the globe has
    // painted its first frame. Text reveals were previously beating the
    // globe to the viewport because this only waited on `load`.
    let loadFired = document.readyState === "complete";
    let globeReady =
      (window as unknown as { __globeReady?: boolean }).__globeReady === true;

    const tryDismiss = () => {
      if (loadFired && globeReady) beginDismiss();
    };

    const onLoad = () => {
      loadFired = true;
      tryDismiss();
    };
    const onGlobeReady = () => {
      globeReady = true;
      tryDismiss();
    };

    document.body.style.overflow = "hidden";

    if (!loadFired) window.addEventListener("load", onLoad, { once: true });
    if (!globeReady) window.addEventListener("telesix:globe-ready", onGlobeReady, { once: true });

    // Belt-and-braces fallback.
    const maxTimer = window.setTimeout(beginDismiss, MAX_WAIT_MS);

    tryDismiss();

    return () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("telesix:globe-ready", onGlobeReady);
      window.clearTimeout(maxTimer);
      document.body.style.overflow = "";
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{
        background: "#000000",
        opacity: fading ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease-out`,
        pointerEvents: fading ? "none" : "auto",
      }}
      aria-hidden
    >
      <div className="relative flex flex-col items-center" style={{ gap: 40 }}>
        {/* Brand mark — six jewel nodes + Royal Gold core, exact construction. */}
        <div
          className="relative"
          style={{ width: ICON_SIZE, height: ICON_SIZE }}
        >
          {NODES.map((node, i) => {
            const delay = -(i * DURATION_S) / NODES.length;
            return (
              <span
                key={i}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: NODE_W,
                  height: NODE_L,
                  marginLeft: -NODE_W / 2,
                  marginTop: -NODE_L / 2,
                  borderRadius: NODE_R,
                  background: node.color,
                  transform: `rotate(${node.angle}deg) translateY(-${NODE_RADIUS}px)`,
                  animation: `preloader-pulse ${DURATION_S}s linear ${delay}s infinite`,
                }}
              />
            );
          })}

          {/* Royal Gold core — slightly larger than a node (1.05u), centred. */}
          <span
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: CORE_D,
              height: CORE_D,
              borderRadius: "50%",
              background: CORE_COLOR,
              transform: "translate(-50%, -50%)",
              animation: `preloader-core-pulse ${DURATION_S * 2}s ease-in-out infinite`,
            }}
          />
        </div>

        {/* Brand wordmark — custom lettering (p.16: "never retyped").
            Loaded from /public/wordmark.png so the lockup is pixel-accurate
            to the brand master instead of a web-font approximation. */}
        <Image
          src="/wordmark.png"
          alt="Telesix Global"
          width={600}
          height={200}
          priority
          className="h-auto w-auto object-contain"
          style={{ maxWidth: 220 }}
        />

      </div>
    </div>
  );
}
