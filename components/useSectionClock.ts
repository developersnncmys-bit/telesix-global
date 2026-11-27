"use client";

import { RefObject, useEffect, useRef, useState } from "react";
import { useSetSimTime } from "./SimTimeContext";

/**
 * Section-owned clock. Each section declares a [start, end] time window.
 * While the section is in view:
 *   - Baseline: ticks +1 min every `tickMs` (default 1 real second per sim min).
 *   - Scrolling sets a FORWARD target (mapped from scroll progress to [start..end]).
 *     The ticker catches up to the target at a bounded rate so fast scrolling
 *     doesn't cause the clock to snap through the whole window instantly.
 *   - Forward-only within the window; clamps at `end`.
 * Publishes to the shared SimTime context so the top-right ClockWidget
 * mirrors the active section.
 *
 * Pass `start` and `end` as stable references (e.g. useRef(...).current).
 */
export function useSectionClock(
  ref: RefObject<HTMLElement | null>,
  start: Date,
  end: Date,
  tickMs = 1000,
  maxCatchupMinPerTick = 2
): Date {
  const [t, setT] = useState<Date>(start);
  const [active, setActive] = useState(false);
  const setGlobal = useSetSimTime();
  const startMsRef = useRef(start.getTime());
  const endMsRef = useRef(end.getTime());
  const targetMsRef = useRef(start.getTime());

  useEffect(() => {
    startMsRef.current = start.getTime();
    endMsRef.current = end.getTime();
  }, [end, start]);

  // Visibility
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => setActive(e.isIntersecting),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);

  // Entry: reset to start.
  useEffect(() => {
    if (!active) return;
    const startDate = new Date(startMsRef.current);
    targetMsRef.current = startMsRef.current;
    setT(startDate);
    setGlobal(startDate);
  }, [active, setGlobal]);

  // Scroll: update target (forward-only).
  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / total));
      const target =
        startMsRef.current + (endMsRef.current - startMsRef.current) * progress;
      if (target > targetMsRef.current) targetMsRef.current = target;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [active, ref]);

  // Ticker: advance by at least +1 min and at most `maxCatchupMinPerTick`
  // toward the (possibly scroll-updated) target. Clamp at end.
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setT((prev) => {
        const prevMs = prev.getTime();
        const baseline = prevMs + 60_000;
        const demand = Math.max(baseline, targetMsRef.current);
        const maxAllowed = prevMs + maxCatchupMinPerTick * 60_000;
        const nextMs = Math.min(demand, maxAllowed, endMsRef.current);
        if (nextMs <= prevMs) return prev;
        const next = new Date(nextMs);
        setGlobal(next);
        return next;
      });
    }, tickMs);
    return () => clearInterval(id);
  }, [active, tickMs, maxCatchupMinPerTick, setGlobal]);

  return t;
}
