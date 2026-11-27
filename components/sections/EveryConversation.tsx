"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { useSimTime } from "../SimTimeContext";
import WorldMapBackground from "../WorldMapBackground";

type Card = { id: number; kind: string; num: string; score: number };
const feed: Card[] = [
  { id: 1, kind: "CHAT", num: "4810", score: 96 },
  { id: 2, kind: "VOICE", num: "4817", score: 92 },
  { id: 3, kind: "EMAIL", num: "4824", score: 98 },
  { id: 4, kind: "CHAT", num: "4831", score: 94 },
  { id: 5, kind: "VOICE", num: "4838", score: 97 },
  { id: 6, kind: "EMAIL", num: "4845", score: 95 },
];

// Two lanes in the middle + lower-middle area (matches reference video exactly).
// Card 0,2,4 → upper lane · Card 1,3,5 → lower lane.
const LANES = [0.44, 0.72];
const CARD_LIFE = 0.38;
const CARD_STEP = 0.095;
const LANE_START = 0.12;

function FlowCard({ card, index, progress }: { card: Card; index: number; progress: MotionValue<number> }) {
  const start = LANE_START + index * CARD_STEP;
  const end = start + CARD_LIFE;
  // Score triggers when card's right edge touches the beam (slightly before center).
  const scoreAt = start + CARD_LIFE * 0.42;
  const lane = LANES[index % LANES.length];

  // Wider sweep so cards clearly enter far-left and exit far-right.
  const x = useTransform(progress, [start, end], [-340, 340]);
  const opacity = useTransform(
    progress,
    [start, start + 0.07, end - 0.09, end],
    [0, 1, 1, 0],
  );

  // Score badge + coaching note both appear together as card hits the beam
  const scoreOpacity = useTransform(progress, [scoreAt - 0.015, scoreAt + 0.02], [0, 1]);
  const scoreScale = useTransform(progress, [scoreAt - 0.015, scoreAt + 0.02], [0.5, 1]);
  const coachOpacity = useTransform(progress, [scoreAt, scoreAt + 0.03], [0, 1]);

  return (
    <motion.div
      style={{ x, opacity, top: `${lane * 100}%` }}
      className="absolute left-1/2 w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="text-[10px] tracking-[0.2em] text-white/55">
          {card.kind} · #{card.num}
        </div>
        <motion.span
          style={{ opacity: scoreOpacity, scale: scoreScale }}
          className="rounded-full bg-emerald-500 text-white text-[10px] font-semibold px-2 py-0.5 origin-center"
        >
          Score {card.score}
        </motion.span>
      </div>
      <div className="h-1 w-full rounded bg-white/10 mb-2" />
      <div className="h-1 w-3/4 rounded bg-white/10" />
      <motion.div
        style={{ opacity: coachOpacity }}
        className="mt-3 text-[11px] text-brand-cyan"
      >
        ✓ Coaching note added
      </motion.div>
    </motion.div>
  );
}

export default function EveryConversation() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const beamOpacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0.3, 1, 1, 0.3]);

  // Shared NY time driven by scroll (TimelineController)
  const now = useSimTime();
  const nyHour12 = ((now.getHours() + 11) % 12) + 1;
  const nyMm = now.getMinutes().toString().padStart(2, "0");
  const nyAmPm = now.getHours() >= 12 ? "PM" : "AM";

  return (
    <section ref={ref} className="relative bg-navy-950 border-t border-white/5" style={{ height: "400vh" }}>
      <div className="sticky top-0 h-screen w-full flex items-center overflow-hidden">
        <WorldMapBackground className="absolute inset-0 w-full h-full" />
        <div className="relative mx-auto max-w-[1200px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start w-full">
          <div className="lg:col-span-5 lg:-ml-[40px]">
            <div className="text-eyebrow mb-4">New York</div>
            <div className="text-[80px] md:text-[112px] font-light tabular-nums tracking-tight text-white leading-none whitespace-nowrap">
              {nyHour12}:{nyMm} {nyAmPm}
            </div>
            <h2 className="mt-8 headline text-[34px] md:text-[42px] text-white">
              Every conversation<br />
              <span className="text-brand-sky/80 font-light">is checked.</span>
            </h2>
            <p className="mt-6 max-w-sm text-white/55 text-sm leading-relaxed">
              Conversations are scored against your standards, and coaching happens every week, not once a quarter.
            </p>
          </div>

          <div className="lg:col-span-7 relative h-[540px]">
            <motion.div
              style={{ opacity: beamOpacity }}
              className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-brand-cyan shadow-[0_0_14px_rgba(110,211,255,0.9)]"
            />
            <div className="absolute left-1/2 -translate-x-1/2 top-2 text-eyebrow whitespace-nowrap">
              Quality check
            </div>

            <div className="relative pt-14 h-full">
              {feed.map((card, i) => (
                <FlowCard key={card.id} card={card} index={i} progress={scrollYProgress} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
