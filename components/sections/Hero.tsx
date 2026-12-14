"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Globe3D from "../Globe3D";

/**
 * Hero — B2B BPO declarative pitch (Dec 2026 rewrite).
 *
 * Pinned/sticky hero: outer section is 220vh tall — enough runway for
 * Globe3D's camera push-in (progress 0.15 → 0.55 = ~48vh of scroll)
 * without burning a full extra screen of dead scroll before the next
 * section slides in. Inner sticky container is 100vh, so the hero stays
 * pinned to the viewport while the user scrolls — the globe animates,
 * then the sticky releases and the next section slides in. Content
 * (headline / paragraph / CTAs) sits above the globe via z-10.
 */

/* Globe3D is imported eagerly (not via next/dynamic) so its JS compiles
   with the main page chunk instead of a separate lazy chunk. In dev the
   lazy chunk could take 10–20s to compile on demand; eager import
   trades a slightly larger main bundle for an instantly-mountable globe.
   Hero is a "use client" component so this still only ships client-side. */

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // Text fades out + drifts up as the globe push-in begins, aligned with
  // Globe3D's PUSH_IN_START = 0.15. Fully faded by 0.25, so the remaining
  // scroll (0.25 → 1) belongs to the globe animation alone.
  const textOpacity = useTransform(scrollYProgress, [0.12, 0.25], [1, 0]);
  const textY = useTransform(scrollYProgress, [0.12, 0.3], [0, -40]);

  /* Mount gate — Globe3D is now imported eagerly (not via next/dynamic)
     so it needs a client-side mount check to avoid r3f hooks running
     during SSR. Flips true immediately after hydration. */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  /* Reveal flag — flips true when the preloader finishes dismissing.
     Text animations and the globe's CSS opacity transition both wait on
     this so the user actually SEES the reveal instead of walking in
     after it already finished under the preloader. */
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      (window as unknown as { __preloaderDone?: boolean }).__preloaderDone
    ) {
      setRevealed(true);
      return;
    }
    const onDone = () => setRevealed(true);
    window.addEventListener("telesix:preloader-done", onDone, { once: true });
    return () => window.removeEventListener("telesix:preloader-done", onDone);
  }, []);

  return (
    <section
      ref={ref}
      id="top"
      data-nav-theme="dark"
      className="relative w-full bg-black"
      style={{ height: "220vh" }}
    >
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden pt-[140px] pb-[60px] bg-black">
        {/* Globe3D — background layer. Camera push-in driven by
            scrollYProgress (0.15 → 0.55). Opacity transitions via plain
            CSS (NOT framer-motion) so Globe3D can mount at any time
            without racing a motion component. The `mounted` gate avoids
            running r3f hooks (useThree/useFrame) during SSR. */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            opacity: revealed ? 1 : 0,
            transition: "opacity 550ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {mounted && <Globe3D scrollYProgress={scrollYProgress} />}
        </div>

        <motion.div
          style={{ opacity: textOpacity, y: textY }}
          className="relative z-10 mx-auto max-w-[1280px] px-6 lg:px-10 w-full"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            transition={{ duration: 0.55, ease: EASE }}
            className="max-w-[1100px] -ml-[10px]"
          >
            <h1
              style={{ fontFamily: "var(--font-hero), system-ui, sans-serif", fontWeight: 700 }}
              className="text-[40px] md:text-[60px] lg:text-[82px] leading-[1.1] tracking-[-0.02em] text-white"
            >
              Human expertise.
              <br />
              <span
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #3D50D0 0%, #6541BB 20%, #9C2A4C 42%, #C8A855 62%, #488865 82%, #437A8F 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  WebkitTextFillColor: "transparent",
                }}
              >
                AI scale.
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
              className="mt-8 max-w-[620px] text-[16px] md:text-[17px] leading-[1.7] text-white/80"
            >
              Telesix Global runs customer experience, intelligent automation and
              back-office operations for enterprise brands — six connected
              capabilities, one named delivery owner, outcomes measured every week.
              Across borders, around the clock.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.55, delay: 0.22, ease: EASE }}
              className="mt-10 flex flex-wrap items-center gap-3"
            >
              <a
                href="#capabilities"
                style={{ background: "#FFFFFF", color: "#0A0810" }}
                className="btn-primary !rounded-[10px] text-[15px] px-7 py-3.5"
              >
                See our services
              </a>
              <a
                href="#enquiry"
                className="btn-ghost !rounded-[10px] text-[15px] px-7 py-3.5"
              >
                Talk to an expert
              </a>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
