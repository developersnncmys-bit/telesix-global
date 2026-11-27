"use client";

import { useEffect, useState } from "react";
import { isLand } from "@/lib/landmask";

/* Module-level cache — the equirectangular land-dot grid is computed ONCE
   for the whole app, not once per <WorldMapBackground /> instance. */
type Dot = { x: number; y: number };
let _dots: Dot[] | null = null;
let _computing = false;
const _subscribers = new Set<(d: Dot[]) => void>();

function computeDots(): Dot[] {
  const out: Dot[] = [];
  const stepLat = 2.5;
  const stepLon = 2.5;
  for (let lat = -60; lat <= 80; lat += stepLat) {
    for (let lon = -175; lon <= 180; lon += stepLon) {
      if (isLand(lat, lon)) {
        const x = ((lon + 180) / 360) * 1000;
        const y = ((90 - lat) / 180) * 500;
        out.push({ x, y });
      }
    }
  }
  return out;
}

function ensureDots(): void {
  if (_dots || _computing) return;
  _computing = true;
  // Defer to after the next paint so initial hydration isn't blocked.
  setTimeout(() => {
    _dots = computeDots();
    _computing = false;
    _subscribers.forEach((fn) => fn(_dots!));
    _subscribers.clear();
  }, 0);
}

export default function WorldMapBackground({
  className = "",
  dotOpacity = 0.035,
  dotRadius = 1.1,
  dotFill = "#6ed3ff",
}: {
  className?: string;
  dotOpacity?: number;
  dotRadius?: number;
  dotFill?: string;
}) {
  const [dots, setDots] = useState<Dot[]>(() => _dots ?? []);

  useEffect(() => {
    if (_dots) {
      setDots(_dots);
      return;
    }
    _subscribers.add(setDots);
    ensureDots();
    return () => {
      _subscribers.delete(setDots);
    };
  }, []);

  return (
    <svg
      viewBox="0 -40 1000 500"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden
    >
      {dots.map((d, i) => (
        <rect
          key={i}
          x={d.x - dotRadius}
          y={d.y - dotRadius}
          width={dotRadius * 2}
          height={dotRadius * 2}
          fill={dotFill}
          opacity={dotOpacity}
        />
      ))}
    </svg>
  );
}
