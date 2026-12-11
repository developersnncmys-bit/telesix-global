"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * ScrollBackground — continuous sapphire-glass backdrop across all
 * post-hero sections (Dec 2026 BPO pivot).
 *
 * Pattern: sticky viewport-sized container + oversized image inside,
 * wrapped around the children so the sticky bg pins to the viewport
 * for the full duration of the content. Content is pulled up with
 * `-mt-[100vh]` so it overlaps the sticky backdrop naturally.
 *
 * As the user scrolls through the wrapper, GSAP ScrollTrigger (scrub
 * 1.2) translates the image vertically — starting with the upper curved
 * glass surfaces, gradually revealing the overlapping illuminated lower
 * surfaces. Subtle horizontal drift + a small scale-up add depth without
 * creating rotation or looping artefacts.
 *
 * Image dimensions are measured on load so the vertical translation
 * range always equals `imgHeight − viewportHeight`, meaning the top of
 * the image is visible at scroll-start and the bottom at scroll-end —
 * no matter what the image's intrinsic aspect ratio is.
 */

export default function ScrollBackground({ children }: { children: ReactNode }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const img = imgRef.current;
    const wrapper = wrapperRef.current;
    const sticky = stickyRef.current;
    if (!img || !wrapper || !sticky) return;

    let trigger: ScrollTrigger | null = null;

    const build = () => {
      if (trigger) {
        trigger.kill();
        trigger = null;
      }
      // Reset image transform before measuring so the natural layout
      // size is recorded, not the already-animated one.
      gsap.set(img, { clearProps: "transform" });

      if (reduce) return;

      const stickyH = sticky.clientHeight || window.innerHeight;
      const imgH = img.offsetHeight || img.naturalHeight;
      // Vertical travel distance (in px): how far the image can slide
      // upward before its bottom edge aligns with the viewport bottom.
      const yRange = Math.max(0, imgH - stickyH);

      const tween = gsap.to(img, {
        y: -yRange,
        xPercent: 3,
        scale: 1.06,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
      trigger = tween.scrollTrigger ?? null;
    };

    // Build once the image is fully loaded so we know its height.
    if (img.complete && img.naturalWidth > 0) {
      build();
    } else {
      img.addEventListener("load", build, { once: true });
    }

    // Rebuild on resize so the travel range stays accurate.
    const onResize = () => {
      ScrollTrigger.refresh();
      build();
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      if (trigger) trigger.kill();
    };
  }, []);

  return (
    <div ref={wrapperRef} className="relative">
      {/* Sticky backdrop — pinned to viewport top while the wrapper is
          in view. Full-screen height, hides anything overflowing its
          bounds so the oversized image never spills horizontally. */}
      <div
        ref={stickyRef}
        aria-hidden
        className="sticky top-0 h-screen w-full overflow-hidden z-0 pointer-events-none"
        style={{ background: "#050811" }}
      >
        {/* Oversized artwork — 110vw wide + left:-5vw so there's a 5vw
            bleed on each side. Centering is done via position (not CSS
            transform) so GSAP can own the `transform` property without
            fighting the layout. The horizontal bleed gives the GSAP
            xPercent tween and scale increase room to animate without
            exposing a hard edge. Height auto preserves the image's
            intrinsic aspect ratio. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src="/hero.png"
          alt=""
          draggable={false}
          className="absolute max-w-none will-change-transform select-none"
          style={{
            width: "110vw",
            height: "auto",
            left: "-5vw",
            top: 0,
          }}
        />

      </div>

      {/* Content pulled up by exactly the sticky height so the first
          child starts aligned with the top of the wrapper (and thus
          overlaps the sticky bg). From here, every child scrolls
          normally over the pinned backdrop. */}
      <div className="relative z-10 -mt-[100vh]">{children}</div>
    </div>
  );
}
